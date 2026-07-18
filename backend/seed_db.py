from app.database import SessionLocal, engine, Base
from app import models
from datetime import datetime, timedelta

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Check if tables are already populated
if db.query(models.Product).count() > 0:
    print("Database already has data. Skipping seeding.")
    db.close()
    exit(0)

print("Seeding database with sample inventory data...")

try:
    # 1. Add Categories
    electronics = models.Category(name="Electronics", description="Smartphones, laptops, accessories, and gadgets")
    office = models.Category(name="Office Supplies", description="Office furniture, writing tools, and organization essentials")
    home = models.Category(name="Home Appliances", description="Smart home devices, kitchen tools, and utility appliances")
    
    db.add_all([electronics, office, home])
    db.commit()  # Commit to generate IDs
    
    # 2. Add Suppliers
    tech_flow = models.Supplier(
        name="TechFlow Distribution",
        contact_person="Sarah Connor",
        email="orders@techflow.com",
        phone="+1-555-0199",
        address="100 Silicon Valley Blvd, San Jose, CA"
    )
    apex_office = models.Supplier(
        name="Apex Office Solutions",
        contact_person="John Doe",
        email="support@apexoffice.com",
        phone="+1-555-0248",
        address="456 Corporate Ave, Chicago, IL"
    )
    global_appliances = models.Supplier(
        name="Global Home Appliances Co.",
        contact_person="Linus Torvalds",
        email="contact@globalappliances.com",
        phone="+1-555-0371",
        address="789 Industrial Pkwy, Austin, TX"
    )
    
    db.add_all([tech_flow, apex_office, global_appliances])
    db.commit()
    
    # 3. Add Products
    p1 = models.Product(
        sku="ELEC-IPH15P",
        name="iPhone 15 Pro 256GB",
        description="Titanium design, A17 Pro chip, advanced triple-camera system",
        price=999.00,
        quantity=45,
        reorder_level=15,
        category_id=electronics.id,
        supplier_id=tech_flow.id
    )
    p2 = models.Product(
        sku="ELEC-MBPM3",
        name="MacBook Pro M3 Max",
        description="16-inch Liquid Retina XDR display, 36GB RAM, 1TB SSD",
        price=2499.00,
        quantity=12,
        reorder_level=5,
        category_id=electronics.id,
        supplier_id=tech_flow.id
    )
    p3 = models.Product(
        sku="ELEC-LOGMX3",
        name="Logitech MX Master 3S Mouse",
        description="Ergonomic wireless mouse with silent clicks and 8K DPI tracking",
        price=99.00,
        quantity=80,
        reorder_level=20,
        category_id=electronics.id,
        supplier_id=tech_flow.id
    )
    
    p4 = models.Product(
        sku="OFFC-ERGOCH",
        name="Ergonomic Task Office Chair",
        description="Adjustable lumbar support, 3D armrests, mesh back for high breathability",
        price=249.99,
        quantity=8,  # Low stock! (reorder_level is 10)
        reorder_level=10,
        category_id=office.id,
        supplier_id=apex_office.id
    )
    p5 = models.Product(
        sku="OFFC-STDESK",
        name="Electric Standing Desk (Dual Motor)",
        description="Bamboo desktop, heights from 60cm to 125cm with 4 memory presets",
        price=499.00,
        quantity=15,
        reorder_level=5,
        category_id=office.id,
        supplier_id=apex_office.id
    )
    
    p6 = models.Product(
        sku="HOME-ESPMAC",
        name="De'Longhi Espresso Coffee Maker",
        description="15-bar professional pressure pump, manual steam wand, brushed stainless steel",
        price=599.99,
        quantity=3,  # Low stock! (reorder_level is 5)
        reorder_level=5,
        category_id=home.id,
        supplier_id=global_appliances.id
    )
    p7 = models.Product(
        sku="HOME-ROBVAC",
        name="Robot Vacuum Cleaner Wi-Fi",
        description="2700Pa suction power, LiDAR mapping navigation, self-charging dock",
        price=299.99,
        quantity=22,
        reorder_level=8,
        category_id=home.id,
        supplier_id=global_appliances.id
    )
    
    db.add_all([p1, p2, p3, p4, p5, p6, p7])
    db.commit()
    
    # 4. Add Historical Transactions (Spread out over past few days)
    now = datetime.utcnow()
    
    t1 = models.Transaction(
        product_id=p1.id,
        type="STOCK_IN",
        quantity=50,
        reason="Initial purchase order from TechFlow",
        timestamp=now - timedelta(days=5)
    )
    t2 = models.Transaction(
        product_id=p1.id,
        type="STOCK_OUT",
        quantity=5,
        reason="Customer sales order #1001",
        timestamp=now - timedelta(days=2)
    )
    
    t3 = models.Transaction(
        product_id=p2.id,
        type="STOCK_IN",
        quantity=15,
        reason="New item arrival",
        timestamp=now - timedelta(days=4)
    )
    t4 = models.Transaction(
        product_id=p2.id,
        type="STOCK_OUT",
        quantity=3,
        reason="Direct corporate sales order",
        timestamp=now - timedelta(days=1)
    )
    
    t5 = models.Transaction(
        product_id=p4.id,
        type="STOCK_IN",
        quantity=20,
        reason="Restock office chair supply",
        timestamp=now - timedelta(days=10)
    )
    t6 = models.Transaction(
        product_id=p4.id,
        type="STOCK_OUT",
        quantity=12,
        reason="Bulk office fit-out contract",
        timestamp=now - timedelta(days=3)
    )
    
    t7 = models.Transaction(
        product_id=p6.id,
        type="STOCK_IN",
        quantity=5,
        reason="Initial test stock batch",
        timestamp=now - timedelta(days=6)
    )
    t8 = models.Transaction(
        product_id=p6.id,
        type="STOCK_OUT",
        quantity=2,
        reason="In-store retail sales",
        timestamp=now - timedelta(days=1)
    )
    
    db.add_all([t1, t2, t3, t4, t5, t6, t7, t8])
    db.commit()
    
    print("Database seeding completed successfully!")
    
except Exception as e:
    print(f"Error seeding database: {e}")
    db.rollback()
finally:
    db.close()
