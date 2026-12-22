from app.models import Role
from tests.conftest import auth_header, make_user, member_payload


def test_member_profile_requires_photo_and_resume_and_rejects_bio_and_skills(client, db) -> None:
    member = make_user(db, "mai@ou.edu", Role.member)
    headers = auth_header(member)

    missing_photo = client.put(
        "/members/me",
        headers=headers,
        json=member_payload(photoUrl=""),
    )
    assert missing_photo.status_code == 422

    missing_resume = client.put(
        "/members/me",
        headers=headers,
        json=member_payload(resumeUrl=""),
    )
    assert missing_resume.status_code == 422

    with_bio = client.put("/members/me", headers=headers, json=member_payload(bio="A long bio"))
    assert with_bio.status_code == 422

    with_skills = client.put(
        "/members/me",
        headers=headers,
        json=member_payload(skills=["Python", "SQL"]),
    )
    assert with_skills.status_code == 422

    saved = client.put("/members/me", headers=headers, json=member_payload(visibleToRecruiters=False))
    assert saved.status_code == 200
    body = saved.json()
    assert body["photoUrl"].startswith("https://")
    assert body["resumeUrl"].endswith(".pdf")
    assert "bio" not in body
    assert "skills" not in body
    assert body["seeking"] == ["Internship", "Full-time"]

    # Hidden profiles stay off the public directory. The resume URL itself is
    # still a public object URL — it is not a signed or authenticated link.
    assert client.get("/members/public").json() == []

    published = client.put("/members/me", headers=headers, json=member_payload())
    assert published.status_code == 200
    public = client.get("/members/public")
    assert public.status_code == 200
    assert public.json()[0]["resumeUrl"] == "https://media.example/resumes/mai.pdf"
    assert "X-Amz-" not in public.json()[0]["resumeUrl"]


def test_members_edit_their_own_profile_and_staff_can_moderate(client, db) -> None:
    owner = make_user(db, "owner@ou.edu", Role.member)
    other = make_user(db, "other@ou.edu", Role.member)
    executive = make_user(db, "exec@ou.edu", Role.exec)

    created = client.put("/members/me", headers=auth_header(owner), json=member_payload())
    assert created.status_code == 200
    profile_id = created.json()["id"]

    cross = client.patch(
        f"/members/{profile_id}",
        headers=auth_header(other),
        json=member_payload(firstName="Hijack"),
    )
    assert cross.status_code == 403

    moderated = client.patch(
        f"/members/{profile_id}",
        headers=auth_header(executive),
        json=member_payload(visibleToRecruiters=False),
    )
    assert moderated.status_code == 200
    assert moderated.json()["visibleToRecruiters"] is False

    listing = client.get("/members", headers=auth_header(other))
    assert listing.status_code == 403
    listing = client.get("/members", headers=auth_header(executive))
    assert listing.status_code == 200
    assert len(listing.json()) == 1
