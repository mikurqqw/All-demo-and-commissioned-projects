import os

class Settings:
    PROJECT_NAME: str = "Teach Me"
    # Для начала используем SQLite (файл db.sqlite3 в папке backend)
    DATABASE_URL: str = "sqlite:///./db.sqlite3"

settings = Settings()