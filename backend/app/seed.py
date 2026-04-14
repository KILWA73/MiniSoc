from app.core.database import SessionLocal
from app.services.seed_service import seed_defaults


def main():
    db = SessionLocal()
    try:
        seed_defaults(db)
        print("MiniSOC seed completed.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
