from sqlalchemy import Column, Integer, String, Float, Boolean
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True)
    phone = Column(String)
    password = Column(String)
    is_admin = Column(Boolean, default=False)

class Table(Base):
    __tablename__ = "tables"
    id = Column(Integer, primary_key=True, index=True)
    number = Column(Integer, unique=True)
    price_kzt = Column(Float)
    is_occupied = Column(Boolean, default=False)

class MenuItem(Base):
    __tablename__ = "menu"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    category = Column(String)
    price_kzt = Column(Float)