import os
import uuid
import logging
import hashlib
import hmac
import base64
from datetime import datetime, timezone

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
import jwt
from fastapi.responses import JSONResponse


# ─────────────────────────────────────────────
# App / Logging
# ─────────────────────────────────────────────

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gopus-world")


# ─────────────────────────────────────────────
# Database
# ─────────────────────────────────────────────

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "gopus_world")

if not MONGO_URL:
    raise RuntimeError("MONGO_URL is not configured")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]


# ─────────────────────────────────────────────
# FastAPI
# ─────────────────────────────────────────────

app = FastAPI(title="GOPUSWORLD03 API")
api_router = APIRouter(prefix="/api")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://gopus-world.vercel.app",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────

class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=128)
    remember_me: bool = False


class AdminLoginRequest(BaseModel):
    username: str
    password: str


class ContentCreate(BaseModel):
    content_type: str = Field(pattern=r"^(movies|games)$")
    title: str = Field(min_length=1, max_length=160)
    url: str = Field(min_length=1, max_length=2000)
    description: str = Field(default="", max_length=500)


class PersonalAccessUpdate(BaseModel):
    enabled: bool


class WebsiteSettingsUpdate(BaseModel):
    maintenance_mode: bool = False

    site_title: str = Field(
        default="GOPUSWORLD03",
        max_length=120
    )

    site_tagline: str = Field(
        default="Everything You Need Is Here",
        max_length=200
    )

    announcement: str = Field(
        default="",
        max_length=300
    )

    maintenance_title: str = Field(
        default="WE'LL BE BACK SOON",
        max_length=120
    )

    maintenance_message: str = Field(
        default="GOPUSWORLD03 is temporarily offline for maintenance.",
        max_length=500
    )

    instagram: str = Field(
        default="",
        max_length=500
    )

    telegram: str = Field(
        default="",
        max_length=500
    )

    github: str = Field(
        default="",
        max_length=500
    )

    whatsapp: str = Field(
        default="",
        max_length=500
    )


# ─────────────────────────────────────────────
# Default Website Settings
# ─────────────────────────────────────────────

DEFAULT_SETTINGS = {
    "settings_id": "website",

    "maintenance_mode": False,

    "site_title": "GOPUSWORLD03",

    "site_tagline": "Everything You Need Is Here",

    "announcement": "",

    "maintenance_title": "WE'LL BE BACK SOON",

    "maintenance_message": (
        "GOPUSWORLD03 is temporarily offline for maintenance."
    ),

    "contact_links": {
        "instagram": "",
        "telegram": "",
        "github": "",
        "whatsapp": "",
    },
}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def get_website_settings():
    settings = await db.website_settings.find_one(
        {"settings_id": "website"},
        {"_id": 0},
    )

    if not settings:
        settings = {
            **DEFAULT_SETTINGS,
            "updated_at": utc_now(),
        }

        await db.website_settings.insert_one(
            dict(settings)
        )

    settings.setdefault(
        "contact_links",
        dict(DEFAULT_SETTINGS["contact_links"])
    )

    return settings


# ─────────────────────────────────────────────
# JWT
# ─────────────────────────────────────────────

JWT_SECRET = os.environ.get("JWT_SECRET")

if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET is not configured")

JWT_ALGORITHM = "HS256"


def create_session_token(
    user_id: str,
    remember_me: bool = False
) -> str:

    # Remember Me ON  -> 30 days
    # Remember Me OFF -> 1 hour

    lifetime = (
        30 * 24 * 60 * 60
        if remember_me
        else 60 * 60
    )

    payload = {
        "sub": user_id,
        "exp": (
            datetime.now(timezone.utc).timestamp()
            + lifetime
        ),
        "type": "session",
        "remember_me": remember_me,
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


def decode_session_token(token: str):
    return jwt.decode(
        token,
        JWT_SECRET,
        algorithms=[JWT_ALGORITHM]
    )


def create_admin_token() -> str:

    payload = {
        "sub": "gopus_admin",

        "exp": (
            datetime.now(timezone.utc).timestamp()
            + (12 * 60 * 60)
        ),

        "type": "admin",
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


def decode_admin_token(token: str):

    return jwt.decode(
        token,
        JWT_SECRET,
        algorithms=[JWT_ALGORITHM]
    )


# ─────────────────────────────────────────────
# Password Security
# ─────────────────────────────────────────────

def hash_password(password: str) -> str:

    salt = os.urandom(16)

    password_hash = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1,
        dklen=64,
    )

    return (
        "scrypt$"
        + base64.b64encode(salt).decode("ascii")
        + "$"
        + base64.b64encode(password_hash).decode("ascii")
    )


def verify_password(
    password: str,
    stored_hash: str
) -> bool:

    try:

        algorithm, salt_b64, hash_b64 = (
            stored_hash.split("$", 2)
        )

        if algorithm != "scrypt":
            return False

        salt = base64.b64decode(
            salt_b64
        )

        expected_hash = base64.b64decode(
            hash_b64
        )

        actual_hash = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=16384,
            r=8,
            p=1,
            dklen=64,
        )

        return hmac.compare_digest(
            actual_hash,
            expected_hash
        )

    except (ValueError, TypeError):
        return False


# ─────────────────────────────────────────────
# Auth Helpers
# ─────────────────────────────────────────────

async def get_current_user(request: Request):

    token = request.cookies.get(
        "gopus_session"
    )

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    try:

        payload = decode_session_token(token)

    except jwt.PyJWTError:

        raise HTTPException(
            status_code=401,
            detail="Invalid session"
        )

    if payload.get("type") != "session":

        raise HTTPException(
            status_code=401,
            detail="Invalid user session"
        )

    user_id = payload.get("sub")

    if not user_id:

        raise HTTPException(
            status_code=401,
            detail="Invalid session"
        )

    user = await db.users.find_one(
        {"user_id": user_id},
        {"_id": 0}
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    user.pop("password_hash", None)
    user.pop("username_lower", None)
    user.pop("_id", None)

    return user


async def get_current_admin(request: Request):

    token = request.cookies.get(
        "gopus_admin_session"
    )

    if not token:

        raise HTTPException(
            status_code=401,
            detail="Admin authentication required"
        )

    try:

        payload = decode_admin_token(token)

    except jwt.PyJWTError:

        raise HTTPException(
            status_code=401,
            detail="Invalid admin session"
        )

    if payload.get("type") != "admin":

        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return {
        "username": os.environ.get(
            "ADMIN_USERNAME",
            "admin"
        ),
        "role": "admin",
    }


# ─────────────────────────────────────────────
# Public Website Status
# ─────────────────────────────────────────────

@api_router.get("/site/status")
async def site_status():

    settings = await get_website_settings()

    return {
        "maintenance_mode": bool(
            settings.get(
                "maintenance_mode",
                False
            )
        ),

        "site_title": settings.get(
            "site_title",
            "GOPUSWORLD03"
        ),

        "site_tagline": settings.get(
            "site_tagline",
            "Everything You Need Is Here"
        ),

        "announcement": settings.get(
            "announcement",
            ""
        ),

        "maintenance_title": settings.get(
            "maintenance_title",
            DEFAULT_SETTINGS[
                "maintenance_title"
            ]
        ),

        "maintenance_message": settings.get(
            "maintenance_message",
            DEFAULT_SETTINGS[
                "maintenance_message"
            ]
        ),

        "contact_links": settings.get(
            "contact_links",
            DEFAULT_SETTINGS[
                "contact_links"
            ]
        ),
    }


# ─────────────────────────────────────────────
# Normal User Registration
# ─────────────────────────────────────────────

@api_router.post("/auth/register")
async def register(
    data: RegisterRequest,
    request: Request
):

    settings = await get_website_settings()

    if settings.get("maintenance_mode"):

        raise HTTPException(
            status_code=503,
            detail=(
                "GOPUSWORLD03 is currently "
                "in maintenance mode."
            )
        )

    username = data.username.strip()

    if not username:

        raise HTTPException(
            status_code=400,
            detail="Username is required"
        )

    if len(username) < 3:

        raise HTTPException(
            status_code=400,
            detail=(
                "Username must contain "
                "at least 3 characters"
            )
        )

    existing = await db.users.find_one(
        {
            "username_lower":
                username.casefold()
        },
        {"_id": 0}
    )

    if existing:

        raise HTTPException(
            status_code=409,
            detail="Username is already registered"
        )

    now = utc_now()

    user = {
        "user_id":
            f"user_{uuid.uuid4().hex[:12]}",

        "username":
            username,

        "username_lower":
            username.casefold(),

        "password_hash":
            hash_password(data.password),

        # Admin can control this later
        "personal_access":
            False,

        "role":
            "user",

        # Keep name available for existing
        # admin dashboard compatibility
        "name":
            username,

        "email":
            "",

        "phone":
            "",

        "date_of_birth":
            "",

        "created_at":
            now,

        "last_login_at":
            now,
    }

    await db.users.insert_one(
        dict(user)
    )

    # Never send password hash
    # or username_lower to frontend
    response_user = {
        key: value
        for key, value in user.items()
        if key not in {
            "password_hash",
            "username_lower",
        }
    }

    # Registration automatically creates
    # a logged-in session.
    token = create_session_token(
        user["user_id"],
        remember_me=False
    )

    result = JSONResponse(
        content=response_user
    )

    is_production = (
        request.url.scheme == "https"
    )

    result.set_cookie(
        key="gopus_session",
        value=token,
        httponly=True,
        secure=is_production,
        samesite=(
            "none"
            if is_production
            else "lax"
        ),
    )

    return result


# ─────────────────────────────────────────────
# Normal User Login
# ─────────────────────────────────────────────

@api_router.post("/auth/login")
async def login(
    data: LoginRequest,
    request: Request
):

    settings = await get_website_settings()

    if settings.get("maintenance_mode"):

        raise HTTPException(
            status_code=503,
            detail=(
                "GOPUSWORLD03 is currently "
                "in maintenance mode."
            )
        )

    username = data.username.strip()

    if not username:

        raise HTTPException(
            status_code=400,
            detail="Username is required"
        )

    user = await db.users.find_one(
        {
            "username_lower":
                username.casefold()
        },
        {"_id": 0}
    )

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    # Super Admin always uses
    # separate Admin Login
    if user.get("role") == "super_admin":

        raise HTTPException(
            status_code=403,
            detail=(
                "Super Admin must use "
                "the Admin Login"
            )
        )

    stored_password = user.get(
        "password_hash"
    )

    if (
        not stored_password
        or not verify_password(
            data.password,
            stored_password
        )
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    now = utc_now()

    await db.users.update_one(
        {"user_id": user["user_id"]},
        {
            "$set": {
                "last_login_at": now
            }
        }
    )

    user["last_login_at"] = now

    # Login activity
    await db.login_events.insert_one({
        "event_id":
            f"login_{uuid.uuid4().hex[:12]}",

        "user_id":
            user["user_id"],

        "username":
            user.get(
                "username",
                username
            ),

        "name":
            user.get(
                "name",
                username
            ),

        "email":
            user.get(
                "email",
                ""
            ),

        "phone":
            user.get(
                "phone",
                ""
            ),

        "login_at":
            now,
    })

    # Remove sensitive fields
    user.pop(
        "password_hash",
        None
    )

    user.pop(
        "username_lower",
        None
    )

    user.pop(
        "_id",
        None
    )

    token = create_session_token(
        user["user_id"],
        remember_me=data.remember_me
    )

    result = JSONResponse(
        content=user
    )

    is_production = (
        request.url.scheme == "https"
    )

    cookie_options = {
        "key":
            "gopus_session",

        "value":
            token,

        "httponly":
            True,

        "secure":
            is_production,

        "samesite":
            (
                "none"
                if is_production
                else "lax"
            ),
    }

    # Remember Me ON:
    # persistent 30-day cookie
    if data.remember_me:

        cookie_options[
            "max_age"
        ] = 30 * 24 * 60 * 60

    # Remember Me OFF:
    # no max_age means browser-session cookie
    result.set_cookie(
        **cookie_options
    )

    return result


# ─────────────────────────────────────────────
# Current User
# ─────────────────────────────────────────────

@api_router.get("/auth/me")
async def me(request: Request):

    return await get_current_user(
        request
    )


# ─────────────────────────────────────────────
# Normal User Logout
# ─────────────────────────────────────────────

@api_router.post("/auth/logout")
async def logout(request: Request):

    result = JSONResponse(
        content={
            "message":
                "Logged out"
        }
    )

    is_production = (
        request.url.scheme == "https"
    )

    result.delete_cookie(
        key="gopus_session",

        secure=is_production,

        samesite=(
            "none"
            if is_production
            else "lax"
        ),
    )

    return result


# ─────────────────────────────────────────────
# User Content
# ─────────────────────────────────────────────

@api_router.get("/content")
async def public_content(
    request: Request,
    type: str | None = None
):

    user = await get_current_user(
        request
    )

    query = {}

    if type in {
        "movies",
        "games"
    }:

        query[
            "content_type"
        ] = type

    items = await db.content.find(
        query,
        {"_id": 0}
    ).sort(
        "created_at",
        -1
    ).to_list(
        length=500
    )

    return {
        "personal_access":
            bool(
                user.get(
                    "personal_access",
                    False
                )
            ),

        "items":
            items,
    }


# ─────────────────────────────────────────────
# Admin Authentication
# ─────────────────────────────────────────────

@api_router.post("/admin/login")
async def admin_login(
    data: AdminLoginRequest,
    request: Request
):

    admin_username = os.environ.get(
        "ADMIN_USERNAME"
    )

    admin_password = os.environ.get(
        "ADMIN_PASSWORD"
    )

    if (
        not admin_username
        or not admin_password
    ):

        raise HTTPException(
            status_code=500,
            detail=(
                "Admin credentials "
                "are not configured"
            )
        )

    if (
        data.username.strip()
        != admin_username
        or data.password
        != admin_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid admin credentials"
        )

    token = create_admin_token()

    result = JSONResponse(
        content={
            "message":
                "Admin login successful",

            "username":
                admin_username,

            "role":
                "admin",
        }
    )

    is_production = (
        request.url.scheme == "https"
    )

    result.set_cookie(
        key="gopus_admin_session",

        value=token,

        httponly=True,

        secure=is_production,

        samesite=(
            "none"
            if is_production
            else "lax"
        ),

        max_age=12 * 60 * 60,
    )

    return result


@api_router.get("/admin/me")
async def admin_me(
    request: Request
):

    return await get_current_admin(
        request
    )


@api_router.post("/admin/logout")
async def admin_logout(
    request: Request
):

    result = JSONResponse(
        content={
            "message":
                "Admin logged out"
        }
    )

    is_production = (
        request.url.scheme == "https"
    )

    result.delete_cookie(
        key="gopus_admin_session",

        secure=is_production,

        samesite=(
            "none"
            if is_production
            else "lax"
        ),
    )

    return result


# ─────────────────────────────────────────────
# Admin: Users + Permissions + Login Activity
# ─────────────────────────────────────────────

@api_router.get("/admin/users")
async def admin_users(
    request: Request
):

    await get_current_admin(
        request
    )

    users = await db.users.find(
        {},
        {
            "_id": 0,

            "user_id": 1,

            "username": 1,

            "name": 1,

            "email": 1,

            "phone": 1,

            "date_of_birth": 1,

            "personal_access": 1,

            "role": 1,

            "created_at": 1,

            "last_login_at": 1,
        },
    ).sort(
        "last_login_at",
        -1
    ).to_list(
        length=1000
    )

    recent_logins = await db.login_events.find(
        {},
        {
            "_id": 0
        },
    ).sort(
        "login_at",
        -1
    ).to_list(
        length=50
    )

    return {
        "total":
            len(users),

        "users":
            users,

        "recent_logins":
            recent_logins,
    }


# ─────────────────────────────────────────────
# Admin: Personal Access
# ─────────────────────────────────────────────

@api_router.patch(
    "/admin/users/{user_id}/personal-access"
)
async def update_personal_access(
    user_id: str,
    data: PersonalAccessUpdate,
    request: Request
):

    await get_current_admin(
        request
    )

    result = await db.users.update_one(
        {
            "user_id":
                user_id
        },
        {
            "$set": {
                "personal_access":
                    bool(
                        data.enabled
                    )
            }
        },
    )

    if result.matched_count == 0:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "user_id":
            user_id,

        "personal_access":
            bool(
                data.enabled
            ),

        "message":
            "Information saved",
    }


# ─────────────────────────────────────────────
# Admin: Content
# ─────────────────────────────────────────────

@api_router.get("/admin/content")
async def admin_content(
    request: Request
):

    await get_current_admin(
        request
    )

    items = await db.content.find(
        {},
        {"_id": 0}
    ).sort(
        "created_at",
        -1
    ).to_list(
        length=1000
    )

    return {
        "items":
            items,

        "total":
            len(items),
    }


@api_router.post("/admin/content")
async def create_content(
    data: ContentCreate,
    request: Request
):

    await get_current_admin(
        request
    )

    now = utc_now()

    item = {
        "content_id":
            f"content_{uuid.uuid4().hex[:12]}",

        "content_type":
            data.content_type,

        "title":
            data.title.strip(),

        "url":
            data.url.strip(),

        "description":
            data.description.strip(),

        "created_at":
            now,

        "updated_at":
            now,
    }

    if (
        not item["title"]
        or not item["url"]
    ):

        raise HTTPException(
            status_code=400,
            detail="Title and link are required"
        )

    await db.content.insert_one(
        dict(item)
    )

    return item


@api_router.delete(
    "/admin/content/{content_id}"
)
async def delete_content(
    content_id: str,
    request: Request
):

    await get_current_admin(
        request
    )

    result = await db.content.delete_one(
        {
            "content_id":
                content_id
        }
    )

    if result.deleted_count == 0:

        raise HTTPException(
            status_code=404,
            detail="Content not found"
        )

    return {
        "message":
            "Content deleted",

        "content_id":
            content_id,
    }


# ─────────────────────────────────────────────
# Admin: Website Settings
# ─────────────────────────────────────────────

@api_router.get("/admin/settings")
async def admin_settings(
    request: Request
):

    await get_current_admin(
        request
    )

    return await get_website_settings()


@api_router.post("/admin/settings")
async def update_admin_settings(
    data: WebsiteSettingsUpdate,
    request: Request
):

    await get_current_admin(
        request
    )

    clean = {
        "maintenance_mode":
            bool(
                data.maintenance_mode
            ),

        "site_title":
            data.site_title.strip()
            or DEFAULT_SETTINGS[
                "site_title"
            ],

        "site_tagline":
            data.site_tagline.strip()
            or DEFAULT_SETTINGS[
                "site_tagline"
            ],

        "announcement":
            data.announcement.strip(),

        "maintenance_title":
            data.maintenance_title.strip()
            or DEFAULT_SETTINGS[
                "maintenance_title"
            ],

        "maintenance_message":
            data.maintenance_message.strip()
            or DEFAULT_SETTINGS[
                "maintenance_message"
            ],

        "contact_links": {
            "instagram":
                data.instagram.strip(),

            "telegram":
                data.telegram.strip(),

            "github":
                data.github.strip(),

            "whatsapp":
                data.whatsapp.strip(),
        },

        "updated_at":
            utc_now(),
    }

    await db.website_settings.update_one(
        {
            "settings_id":
                "website"
        },

        {
            "$set":
                clean,

            "$setOnInsert": {
                "settings_id":
                    "website"
            },
        },

        upsert=True,
    )

    return await get_website_settings()


# ─────────────────────────────────────────────
# Health
# ─────────────────────────────────────────────

@api_router.get("/health")
async def health():

    return {
        "status":
            "ok",

        "app":
            "GOPUSWORLD03",
    }


# ─────────────────────────────────────────────
# Include API Router
# ─────────────────────────────────────────────

app.include_router(
    api_router
)


# ─────────────────────────────────────────────
# Root
# ─────────────────────────────────────────────

@app.get("/")
async def root():

    return {
        "message":
            "GOPUSWORLD03 API",

        "status":
            "running",
    }