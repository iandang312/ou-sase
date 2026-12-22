from app.models import Role
from tests.conftest import auth_header, make_user


def test_sponsor_and_event_photo_crud(client, db) -> None:
    executive = make_user(db, "exec@ou.edu", Role.exec)
    headers = auth_header(executive)

    sponsor = client.post(
        "/sponsors",
        headers=headers,
        json={
            "name": "Example Energy Co.",
            "tier": "Gold",
            "websiteUrl": "https://example.com",
            "blurb": "Hosts a resume workshop.",
            "since": 2024,
            "active": True,
            "order": 2,
        },
    )
    assert sponsor.status_code == 201
    sponsor_id = sponsor.json()["id"]
    assert sponsor.json()["order"] == 2

    hidden = client.patch(
        f"/sponsors/{sponsor_id}",
        headers=headers,
        json={
            "name": "Example Energy Co.",
            "tier": "Gold",
            "active": False,
            "order": 2,
        },
    )
    assert hidden.status_code == 200
    assert client.get("/sponsors").json() == []
    staff_list = client.get("/sponsors?include_inactive=true", headers=headers)
    assert staff_list.status_code == 200
    assert len(staff_list.json()) == 1

    event = client.post(
        "/events",
        headers=headers,
        json={"title": "Lunar New Year", "location": "Oklahoma Memorial Union"},
    )
    assert event.status_code == 201
    event_id = event.json()["id"]

    photo = client.post(
        "/event-photos",
        headers=headers,
        json={
            "photoUrl": "https://media.example/events/lny.jpg",
            "alt": "Lunar New Year celebration on campus",
            "caption": "Lunar New Year",
            "eventId": event_id,
            "date": "2026-02-10",
            "rotation": -4,
            "scale": 1.1,
            "featured": True,
            "order": 3,
        },
    )
    assert photo.status_code == 201
    body = photo.json()
    assert body["eventId"] == event_id
    assert body["date"] == "2026-02-10"
    assert body["order"] == 3
    public = client.get("/event-photos")
    assert public.status_code == 200
    assert public.json()[0]["photoUrl"] == "https://media.example/events/lny.jpg"

    assert client.delete(f"/event-photos/{body['id']}", headers=headers).status_code == 204
    assert client.delete(f"/sponsors/{sponsor_id}", headers=headers).status_code == 204


def test_exec_board_keeps_inactive_history(client, db) -> None:
    admin = make_user(db, "admin@ou.edu", Role.admin)
    headers = auth_header(admin)
    created = client.post(
        "/execs",
        headers=headers,
        json={
            "email": "past.president@ou.edu",
            "displayName": "Past President",
            "position": "President",
            "active": False,
            "sortOrder": 1,
            "userId": admin.id,
        },
    )
    assert created.status_code == 201
    listed = client.get("/execs", headers=headers)
    assert listed.status_code == 200
    assert listed.json()[0]["active"] is False
    assert listed.json()[0]["position"] == "President"

    member = make_user(db, "member@ou.edu", Role.member)
    assert client.get("/execs", headers=auth_header(member)).status_code == 403


def test_uploads_are_public_urls_and_members_cannot_write_other_folders(client, db, monkeypatch) -> None:
    member = make_user(db, "member@ou.edu", Role.member)
    executive = make_user(db, "exec@ou.edu", Role.exec)

    unconfigured = client.post(
        "/uploads",
        headers=auth_header(member),
        data={"folder": "resumes"},
        files={"file": ("resume.pdf", b"%PDF-1.4", "application/pdf")},
    )
    assert unconfigured.status_code == 503

    monkeypatch.setattr("app.routers.uploads.r2_configured", lambda: True)
    monkeypatch.setattr(
        "app.routers.uploads.upload_bytes",
        lambda key, body, content_type: f"https://media.example/{key}",
    )

    denied = client.post(
        "/uploads",
        headers=auth_header(member),
        data={"folder": "events"},
        files={"file": ("photo.png", b"\x89PNG", "image/png")},
    )
    assert denied.status_code == 403

    uploaded = client.post(
        "/uploads",
        headers=auth_header(member),
        data={"folder": "resumes"},
        files={"file": ("resume.pdf", b"%PDF-1.4", "application/pdf")},
    )
    assert uploaded.status_code == 201
    url = uploaded.json()["publicUrl"]
    assert url.startswith("https://media.example/resumes/")
    assert "X-Amz-" not in url
    assert "?" not in url

    staff_photo = client.post(
        "/uploads",
        headers=auth_header(executive),
        data={"folder": "events"},
        files={"file": ("photo.png", b"\x89PNG", "image/png")},
    )
    assert staff_photo.status_code == 201
    assert staff_photo.json()["publicUrl"].startswith("https://media.example/events/")
