from pydantic import BaseModel

class UserCreate(BaseModel):
    phone: str
    username: str
    password: str
    role: str

class UserLogin(BaseModel):
    phone: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str