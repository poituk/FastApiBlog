from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy import Engine, Integer, select
from sqlmodel import Field, Session, SQLModel, create_engine, select
from fastapi.staticfiles import StaticFiles

app = FastAPI()


class Post(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    author: str = Field(index=True)
    title: str = Field(default=True, index=True)
    text: str | None = Field()

class PostUpdate(SQLModel):
    author: str = Field()
    title: str = Field(default=True)
    text: str = Field()

sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

connect_args = {"check_same_thread": False}
engine = create_engine(sqlite_url, connect_args=connect_args)


def create_db_and_tables():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


@app.post("/create_post")
async def create_post(new_post: Post, session: SessionDep):
    session.add(new_post)
    session.commit()
    session.refresh(new_post)
    return new_post


@app.get("/get_posts")
def get_posts(session: SessionDep):
    result = session.exec(select(Post))
    posts = result.all()
    return posts


@app.get("/get_post/{post_id}")
def get_post_by_id(post_id: int, session: SessionDep):
    post = session.get(Post, post_id)

    if not post:
        raise HTTPException(status_code=404, detail="Not found")

    return post


@app.put("/update_post/{post_id}")
def update_post(post_id: int, new_post: PostUpdate, session: SessionDep):
    post = session.get(Post, post_id)

    if not post:
        raise HTTPException(status_code=404, detail="Not found")

    post.title = new_post.title
    post.text = new_post.text
    session.commit()
    session.refresh(post)
    return {"ok": True}


@app.delete("/delete_post/{post_id}")
def delete_post_by_id(post_id: int, session: SessionDep):
    post = session.get(Post, post_id)

    if not post:
        raise HTTPException(status_code=404, detail="Not found")

    session.delete(post)
    session.commit()

    return {"ok": True}


@app.on_event("startup")
def on_startup():
    create_db_and_tables()


@app.get("/")
def index():
    from fastapi.responses import FileResponse

    return FileResponse("static/index.html")


app.mount("/", StaticFiles(directory="static", html=True), name="static")
