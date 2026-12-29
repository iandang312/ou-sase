from app.models import Role
from tests.conftest import auth_header, make_user


def test_signup_login_and_me(client) -> None:
    created = client.post(
        "/auth/signup",
        json={"email": "New.Member@ou.edu", "password": "password123", "displayName": "New Member"},
    )
    assert created.status_code == 201
    body = created.json()
    assert body["user"]["role"] == "member"
    assert body["user"]["email"] == "new.member@ou.edu"
    assert body["tokenType"] == "bearer"
    assert body["accessToken"]

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {body['accessToken']}"})
    assert me.status_code == 200
    assert me.json()["displayName"] == "New Member"

    logged_in = client.post(
        "/auth/login",
        json={"email": "new.member@ou.edu", "password": "password123"},
    )
    assert logged_in.status_code == 200
    assert logged_in.json()["user"]["id"] == body["user"]["id"]


def test_signup_cannot_choose_a_role(client) -> None:
    response = client.post(
        "/auth/signup",
        json={"email": "a@ou.edu", "password": "password123", "role": "admin"},
    )
    assert response.status_code == 422


def test_login_rejects_bad_password_and_duplicate_signup(client) -> None:
    client.post("/auth/signup", json={"email": "a@ou.edu", "password": "password123"})
    bad = client.post("/auth/login", json={"email": "a@ou.edu", "password": "wrong-password"})
    assert bad.status_code == 401
    again = client.post("/auth/signup", json={"email": "a@ou.edu", "password": "password123"})
    assert again.status_code == 409


def test_rbac_role_changes_are_admin_only(client, db) -> None:
    admin = make_user(db, "admin@ou.edu", Role.admin)
    executive = make_user(db, "exec@ou.edu", Role.exec)
    member = make_user(db, "member@ou.edu", Role.member)

    forbidden = client.patch(
        f"/users/{member.id}",
        headers=auth_header(executive),
        json={"role": "admin"},
    )
    assert forbidden.status_code == 403

    member_attempt = client.patch(
        f"/users/{executive.id}",
        headers=auth_header(member),
        json={"role": "member"},
    )
    assert member_attempt.status_code == 403

    promoted = client.patch(
        f"/users/{member.id}",
        headers=auth_header(admin),
        json={"role": "exec"},
    )
    assert promoted.status_code == 200
    assert promoted.json()["role"] == "exec"

    # An exec still cannot touch roles after being promoted from member.
    still_forbidden = client.patch(
        f"/users/{admin.id}",
        headers=auth_header(member),
        json={"active": False},
    )
    assert still_forbidden.status_code == 403


def test_cannot_remove_the_last_active_admin(client, db) -> None:
    admin = make_user(db, "admin@ou.edu", Role.admin)
    demote = client.patch(f"/users/{admin.id}", headers=auth_header(admin), json={"role": "member"})
    assert demote.status_code == 400
    deactivate = client.patch(
        f"/users/{admin.id}",
        headers=auth_header(admin),
        json={"active": False},
    )
    assert deactivate.status_code == 400

    other = make_user(db, "other-admin@ou.edu", Role.admin)
    demote_ok = client.patch(
        f"/users/{admin.id}",
        headers=auth_header(other),
        json={"role": "exec"},
    )
    assert demote_ok.status_code == 200
    assert demote_ok.json()["role"] == "exec"


def test_deactivated_token_is_rejected(client, db) -> None:
    admin = make_user(db, "admin@ou.edu", Role.admin)
    member = make_user(db, "member@ou.edu", Role.member)
    headers = auth_header(member)
    assert client.get("/auth/me", headers=headers).status_code == 200
    client.patch(f"/users/{member.id}", headers=auth_header(admin), json={"active": False})
    assert client.get("/auth/me", headers=headers).status_code == 401


def test_member_cannot_manage_events_but_exec_can(client, db) -> None:
    executive = make_user(db, "exec@ou.edu", Role.exec)
    member = make_user(db, "member@ou.edu", Role.member)
    payload = {"title": "General body meeting", "description": "Week 3", "location": "Gallogly"}

    denied = client.post("/events", headers=auth_header(member), json=payload)
    assert denied.status_code == 403

    created = client.post("/events", headers=auth_header(executive), json=payload)
    assert created.status_code == 201
    event_id = created.json()["id"]
    assert client.get("/events").json()[0]["title"] == "General body meeting"

    removed = client.delete(f"/events/{event_id}", headers=auth_header(executive))
    assert removed.status_code == 204
    assert client.get("/events").json() == []


def test_activity_log_records_staff_changes_and_hides_them_from_members(client, db) -> None:
    executive = make_user(db, "exec@ou.edu", Role.exec)
    member = make_user(db, "member@ou.edu", Role.member)
    updated = client.put(
        "/site",
        headers=auth_header(executive),
        json={
            "contactEmail": "officers@ou.edu",
            "joinFormUrl": "https://forms.gle/join-ou-sase",
            "instagramUrl": "https://www.instagram.com/ousase",
            "linkedinUrl": "https://www.linkedin.com/company/ou-sase",
            "discordUrl": "",
            "stats": [
                {
                    "target": 80,
                    "suffix": "+",
                    "label": "active members",
                    "caption": "Students who show up",
                    "tone": "blue",
                }
            ],
            "timeline": [
                {
                    "tag": "Welcome",
                    "title": "Involvement fair",
                    "body": "Meet the chapter at the fair.",
                    "tone": "peach",
                }
            ],
        },
    )
    assert updated.status_code == 200
    assert updated.json()["contactEmail"] == "officers@ou.edu"
    assert updated.json()["socials"] == [
        {"label": "Instagram", "href": "https://www.instagram.com/ousase"},
        {"label": "LinkedIn", "href": "https://www.linkedin.com/company/ou-sase"},
    ]

    hidden = client.get("/activity", headers=auth_header(member))
    assert hidden.status_code == 403

    logs = client.get("/activity", headers=auth_header(executive))
    assert logs.status_code == 200
    assert any(entry["action"] == "site.update" and entry["actorEmail"] == "exec@ou.edu" for entry in logs.json())
