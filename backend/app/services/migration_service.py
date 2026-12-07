
from app.database import (
    execute,
    rows_as_dicts,
    table_exists,
    get_table_columns,
    create_index,
)


# =========================================================
# SAFE DATA MIGRATIONS
# =========================================================
# Schema migrations are handled by database.py.
# This file handles data normalization and index checks.
# =========================================================


# =========================================================
# MIGRATE OLD RSVP STATUS
# =========================================================

async def migrate_old_rsvp_status():

    if not await table_exists("rsvps"):
        return

    columns = await get_table_columns("rsvps")

    if "status" not in columns or "attendance" not in columns:
        return

    await execute(
        """
        UPDATE rsvps
        SET attendance = CASE
            WHEN LOWER(TRIM(status)) IN (
                'yes',
                'attending',
                'confirmed',
                'accepted'
            ) THEN 'yes'

            WHEN LOWER(TRIM(status)) IN (
                'no',
                'not_attending',
                'not attending',
                'declined',
                'rejected'
            ) THEN 'no'

            WHEN LOWER(TRIM(status)) IN (
                'maybe',
                'pending',
                'tentative'
            ) THEN 'maybe'

            ELSE attendance
        END
        WHERE (
            attendance IS NULL
            OR TRIM(attendance) = ''
        )
        AND status IS NOT NULL
        """
    )


# =========================================================
# NORMALIZE GUEST INVITATIONS
# =========================================================

async def normalize_guest_invitations():

    if not await table_exists("guests"):
        return

    columns = await get_table_columns("guests")

    required_columns = {
        "invitation_type",
        "max_guests",
    }

    if not required_columns.issubset(columns):
        return

    await execute(
        """
        UPDATE guests
        SET invitation_type = 'individual'
        WHERE invitation_type IS NULL
           OR TRIM(invitation_type) = ''
        """
    )

    await execute(
        """
        UPDATE guests
        SET max_guests = 1
        WHERE max_guests IS NULL
           OR max_guests < 1
        """
    )



# =========================================================
# NORMALIZE EVENT SESSIONS
# =========================================================

async def normalize_event_sessions():

    if not await table_exists("wedding_events"):
        return

    columns = await get_table_columns("wedding_events")

    if "session" not in columns:
        return

    await execute(
        """
        UPDATE wedding_events
        SET session = 'morning'
        WHERE session IS NULL
           OR TRIM(session) = ''
        """
    )



# =========================================================
# NORMALIZE RSVP GUEST COUNTS
# =========================================================

async def normalize_rsvp_guest_counts():

    if not await table_exists("rsvps"):
        return

    columns = await get_table_columns("rsvps")

    if "guests_count" not in columns:
        return

    await execute(
        """
        UPDATE rsvps
        SET guests_count = 1
        WHERE guests_count IS NULL
           OR guests_count < 1
        """
    )



# =========================================================
# ENSURE PROJECT INDEXES
# =========================================================

async def create_project_indexes():

    indexes = [
        (
            "idx_weddings_status",
            "weddings",
            "status",
        ),
        (
            "idx_wedding_settings_wedding",
            "wedding_settings",
            "wedding_id",
        ),
        (
            "idx_wedding_events_project_session",
            "wedding_events",
            "wedding_id, session, sort_order",
        ),
        (
            "idx_guests_wedding",
            "guests",
            "wedding_id",
        ),
        (
            "idx_guests_wedding_invitation_code",
            "guests",
            "wedding_id, invitation_code",
        ),
        (
            "idx_rsvps_wedding",
            "rsvps",
            "wedding_id",
        ),
        (
            "idx_rsvps_guest",
            "rsvps",
            "guest_id",
        ),
        (
            "idx_rsvps_wedding_guest",
            "rsvps",
            "wedding_id, guest_id",
        ),
        (
            "idx_gallery_wedding_sort",
            "gallery",
            "wedding_id, sort_order",
        ),
        (
            "idx_project_images_wedding_category",
            "project_images",
            "wedding_id, category",
        ),
    ]

    for index_name, table_name, column_names in indexes:

        if not await table_exists(table_name):
            continue

        columns = await get_table_columns(table_name)

        required = {
            column.strip()
            for column in column_names.split(",")
        }

        if not required.issubset(columns):
            print(
                f"[MIGRATION WARNING] Skipped index "
                f"{index_name}: missing columns."
            )
            continue

        await create_index(
            index_name,
            table_name,
            column_names,
        )



# =========================================================
# RUN ALL DATA MIGRATIONS
# =========================================================

async def run_migrations():


    await migrate_old_rsvp_status()

    await normalize_guest_invitations()

    await normalize_event_sessions()

    await normalize_rsvp_guest_counts()

    await create_project_indexes()

