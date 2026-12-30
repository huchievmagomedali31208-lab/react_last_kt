import json
from contextlib import closing
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException

from auth import current_user, router
from database import connect, folder, init_db
from models import CartItem, ContactForm, Message, Order, OrderForm, Product, User

app = FastAPI(title="Tech Store")
app.include_router(router)
init_db()

data = json.loads((folder / "products.json").read_text(encoding="utf-8"))
catalog = {item["id"]: Product(**item) for item in data}


@app.get("/api/products", response_model=list[Product])
def products():
    return list(catalog.values())


@app.get("/api/products/{product_id}", response_model=Product)
def find_product(product_id: int):
    if product_id not in catalog:
        raise HTTPException(404, "Товар не найден")
    return catalog[product_id]


@app.get("/api/orders", response_model=list[Order])
def orders(user: User = Depends(current_user)):
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM orders WHERE userId = ? ORDER BY id DESC", (user.id,))
        result = []
        for row in rows:
            order = dict(row)
            order["items"] = json.loads(order["items"])
            result.append(Order(**order))
        return result


@app.post("/api/orders", response_model=Order, status_code=201)
def create_order(form: OrderForm, user: User = Depends(current_user)):
    items = []
    total = 0
    seen = set()
    for line in form.items:
        if line.productId in seen:
            raise HTTPException(400, "Товар повторяется в заказе")
        seen.add(line.productId)
        product = find_product(line.productId)
        items.append(CartItem(product=product, quantity=line.quantity))
        total += product.price * line.quantity

    created = datetime.now(timezone.utc)
    snapshot = json.dumps([item.model_dump() for item in items], ensure_ascii=False)
    with closing(connect()) as db, db:
        result = db.execute("""
            INSERT INTO orders (userId, createdAt, name, phone, address, items, total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (user.id, created.isoformat(), form.name, form.phone, form.address, snapshot, total))
        return Order(id=result.lastrowid, createdAt=created, total=total, name=form.name,
                     phone=form.phone, address=form.address, items=items)


@app.delete("/api/orders/{order_id}", response_model=Message)
def cancel_order(order_id: int, user: User = Depends(current_user)):
    with closing(connect()) as db, db:
        result = db.execute("DELETE FROM orders WHERE id = ? AND userId = ?",
                            (str(order_id), user.id))
        if not result.rowcount:
            raise HTTPException(404, "Заказ не найден")
        return Message(message="Заказ отменён")


@app.post("/api/contact", response_model=Message, status_code=201)
def contact(form: ContactForm):
    with closing(connect()) as db, db:
        db.execute("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
                   (form.name, form.email, form.message))
    return Message(message="Спасибо! Мы получили ваше сообщение.")
