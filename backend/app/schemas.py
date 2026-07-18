from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: int

    class Config:
        from_attributes = True


# Supplier Schemas
class SupplierBase(BaseModel):
    name: str
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class SupplierCreate(SupplierBase):
    pass

class Supplier(SupplierBase):
    id: int

    class Config:
        from_attributes = True


# Nested Schemas for Product Response
class CategorySimple(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class SupplierSimple(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


# Product Schemas
class ProductBase(BaseModel):
    sku: str
    name: str
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    quantity: int = Field(default=0, ge=0)
    reorder_level: int = Field(default=10, ge=0)
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    quantity: Optional[int] = Field(None, ge=0)
    reorder_level: Optional[int] = Field(None, ge=0)
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None


class Product(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime
    category: Optional[CategorySimple] = None
    supplier: Optional[SupplierSimple] = None

    class Config:
        from_attributes = True


# Transaction Schemas
class TransactionBase(BaseModel):
    product_id: int
    type: str  # "STOCK_IN", "STOCK_OUT", "ADJUSTMENT"
    quantity: int  # Amount changed (positive/negative)
    reason: Optional[str] = None

class TransactionCreate(TransactionBase):
    pass

class ProductSimple(BaseModel):
    id: int
    sku: str
    name: str

    class Config:
        from_attributes = True

class Transaction(TransactionBase):
    id: int
    timestamp: datetime
    product: Optional[ProductSimple] = None

    class Config:
        from_attributes = True


# Schema for Adjusting Stock Directly
class StockAdjustmentRequest(BaseModel):
    quantity: int  # Must be positive to add, negative to subtract
    reason: str


# Dashboard Statistics Schema
class DashboardStats(BaseModel):
    total_products: int
    total_stock_value: float
    low_stock_count: int
    total_categories: int
    total_suppliers: int
