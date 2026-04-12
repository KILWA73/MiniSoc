from pydantic import BaseModel

from app.schemas.common import UserRole


class LoginResponseUser(BaseModel):
    id: str
    email: str
    name: str
    role: UserRole


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: LoginResponseUser
