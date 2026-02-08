from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import redis
import jwt
import datetime
import os

app = FastAPI(title="Auth API")

# Redis connection
redis_host = os.getenv("REDIS_HOST", "localhost")
redis_port = int(os.getenv("REDIS_PORT", "6379"))
r = redis.Redis(host=redis_host, port=redis_port, decode_responses=True)

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")

class User(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

@app.get("/")
def read_root():
    return {"message": "Auth API is running", "version": "1.0"}

@app.get("/health")
def health_check():
    try:
        r.ping()
        return {"status": "healthy", "redis": "connected"}
    except:
        return {"status": "unhealthy", "redis": "disconnected"}

@app.post("/register")
def register(user: User):
    if r.exists(f"user:{user.username}"):
        raise HTTPException(status_code=400, detail="User already exists")
    
    r.set(f"user:{user.username}", user.password)
    return {"message": "User registered successfully"}

@app.post("/login")
def login(user: User):
    stored_password = r.get(f"user:{user.username}")
    
    if not stored_password or stored_password != user.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = jwt.encode({
        "username": user.username,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, SECRET_KEY, algorithm="HS256")
    
    return {"access_token": token, "token_type": "bearer"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
