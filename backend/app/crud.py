from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from . import models, schemas
from fastapi import HTTPException, status

# --- Category CRUD ---

def get_category(db: Session, category_id: int):
    return db.query(models.Category).filter(models.Category.id == category_id).first()

def get_category_by_name(db: Session, name: str):
    return db.query(models.Category).filter(models.Category.name == name).first()

def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Category).offset(skip).limit(limit).all()

def create_category(db: Session, category: schemas.CategoryCreate):
    db_category = models.Category(name=category.name, description=category.description)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

def delete_category(db: Session, category_id: int):
    db_category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if db_category:
        db.delete(db_category)
        db.commit()
        return True
    return False


# --- Supplier CRUD ---

def get_supplier(db: Session, supplier_id: int):
    return db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()

def get_suppliers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Supplier).offset(skip).limit(limit).all()

def create_supplier(db: Session, supplier: schemas.SupplierCreate):
    db_supplier = models.Supplier(
        name=supplier.name,
        contact_person=supplier.contact_person,
        email=supplier.email,
        phone=supplier.phone,
        address=supplier.address
    )
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier

def update_supplier(db: Session, supplier_id: int, supplier_update: schemas.SupplierCreate):
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not db_supplier:
        return None
    
    for key, value in supplier_update.model_dump(exclude_unset=True).items():
        setattr(db_supplier, key, value)
        
    db.commit()
    db.refresh(db_supplier)
    return db_supplier

def delete_supplier(db: Session, supplier_id: int):
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if db_supplier:
        db.delete(db_supplier)
        db.commit()
        return True
    return False


# --- Product CRUD ---

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_product_by_sku(db: Session, sku: str):
    return db.query(models.Product).filter(models.Product.sku == sku).first()

def get_products(db: Session, skip: int = 0, limit: int = 100, category_id: int = None, low_stock: bool = False):
    query = db.query(models.Product)
    if category_id is not None:
        query = query.filter(models.Product.category_id == category_id)
    if low_stock:
        query = query.filter(models.Product.quantity <= models.Product.reorder_level)
    return query.offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(
        sku=product.sku,
        name=product.name,
        description=product.description,
        price=product.price,
        quantity=product.quantity,
        reorder_level=product.reorder_level,
        category_id=product.category_id,
        supplier_id=product.supplier_id
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    
    # If the product is created with stock, log the initial stock transaction
    if db_product.quantity > 0:
        db_transaction = models.Transaction(
            product_id=db_product.id,
            type="STOCK_IN",
            quantity=db_product.quantity,
            reason="Initial stock setup"
        )
        db.add(db_transaction)
        db.commit()
        
    return db_product

def update_product(db: Session, product_id: int, product_update: schemas.ProductUpdate):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        return None
    
    update_data = product_update.model_dump(exclude_unset=True)
    
    # Check if quantity is being updated directly to log a transaction
    if "quantity" in update_data:
        old_qty = db_product.quantity
        new_qty = update_data["quantity"]
        diff = new_qty - old_qty
        if diff != 0:
            tx_type = "STOCK_IN" if diff > 0 else "STOCK_OUT"
            db_transaction = models.Transaction(
                product_id=db_product.id,
                type=tx_type,
                quantity=abs(diff),
                reason="Direct quantity override"
            )
            db.add(db_transaction)
            
    for key, value in update_data.items():
        setattr(db_product, key, value)
        
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return True
    return False


# --- Stock Adjustments and Transactions ---

def adjust_stock(db: Session, product_id: int, quantity_change: int, reason: str):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    new_quantity = db_product.quantity + quantity_change
    if new_quantity < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=f"Cannot reduce stock below 0. Current stock is {db_product.quantity}."
        )
        
    # Update product quantity
    db_product.quantity = new_quantity
    
    # Create transaction log
    tx_type = "STOCK_IN" if quantity_change > 0 else "STOCK_OUT"
    if quantity_change == 0:
        tx_type = "ADJUSTMENT"
        
    db_transaction = models.Transaction(
        product_id=product_id,
        type=tx_type,
        quantity=abs(quantity_change),
        reason=reason
    )
    
    db.add(db_transaction)
    db.commit()
    db.refresh(db_product)
    
    return db_product, db_transaction

def get_transactions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Transaction).order_by(models.Transaction.timestamp.desc()).offset(skip).limit(limit).all()

def get_product_transactions(db: Session, product_id: int):
    return db.query(models.Transaction).filter(models.Transaction.product_id == product_id).order_by(models.Transaction.timestamp.desc()).all()


# --- Dashboard Stats ---

def get_dashboard_stats(db: Session) -> schemas.DashboardStats:
    total_products = db.query(models.Product).count()
    total_categories = db.query(models.Category).count()
    total_suppliers = db.query(models.Supplier).count()
    
    # Calculate total stock value: Sum(quantity * price)
    # If no products, return 0.0
    val_query = db.query(func.sum(models.Product.quantity * models.Product.price)).scalar()
    total_stock_value = float(val_query) if val_query is not None else 0.0
    
    # Calculate low stock count
    low_stock_count = db.query(models.Product).filter(models.Product.quantity <= models.Product.reorder_level).count()
    
    return schemas.DashboardStats(
        total_products=total_products,
        total_stock_value=total_stock_value,
        low_stock_count=low_stock_count,
        total_categories=total_categories,
        total_suppliers=total_suppliers
    )
