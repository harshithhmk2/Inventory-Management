import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Tags,
  Users,
  History,
  Plus,
  Edit,
  Trash2,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  X,
  Search,
  SlidersHorizontal,
  PackagePlus,
  UserPlus,
  Tag
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // Core Entity States
  const [stats, setStats] = useState({
    total_products: 0,
    total_stock_value: 0,
    low_stock_count: 0,
    total_categories: 0,
    total_suppliers: 0
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Modal Open States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [isAdjustStockOpen, setIsAdjustStockOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isEditSupplierOpen, setIsEditSupplierOpen] = useState(false);

  // Selected Item States for Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Form States
  const [productForm, setProductForm] = useState({
    sku: '', name: '', description: '', price: '', quantity: 0, reorder_level: 10, category_id: '', supplier_id: ''
  });
  const [adjustForm, setAdjustForm] = useState({ quantity: '', reason: 'Stock intake' });
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [supplierForm, setSupplierForm] = useState({
    name: '', contact_person: '', email: '', phone: '', address: ''
  });

  // --- Alert Utility ---
  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 4000);
  };

  // --- Fetch API Handlers ---
  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchProducts(),
        fetchCategories(),
        fetchSuppliers(),
        fetchTransactions()
      ]);
    } catch (err) {
      showAlert('Error loading data: ' + err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    const data = await res.json();
    setStats(data);
  };

  const fetchProducts = async () => {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const data = await res.json();
    setProducts(data);
  };

  const fetchCategories = async () => {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    const data = await res.json();
    setCategories(data);
  };

  const fetchSuppliers = async () => {
    const res = await fetch(`${API_BASE}/suppliers`);
    if (!res.ok) throw new Error('Failed to fetch suppliers');
    const data = await res.json();
    setSuppliers(data);
  };

  const fetchTransactions = async () => {
    const res = await fetch(`${API_BASE}/transactions`);
    if (!res.ok) throw new Error('Failed to fetch transactions');
    const data = await res.json();
    setTransactions(data);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // --- CRUD Handlers ---

  // Create Product
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: parseFloat(productForm.price),
        quantity: parseInt(productForm.quantity),
        reorder_level: parseInt(productForm.reorder_level),
        category_id: productForm.category_id ? parseInt(productForm.category_id) : null,
        supplier_id: productForm.supplier_id ? parseInt(productForm.supplier_id) : null
      };

      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not create product');
      }

      showAlert('Product created successfully');
      setIsProductModalOpen(false);
      setProductForm({ sku: '', name: '', description: '', price: '', quantity: 0, reorder_level: 10, category_id: '', supplier_id: '' });
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Edit Product Form Trigger
  const triggerEditProduct = (prod) => {
    setSelectedProduct(prod);
    setProductForm({
      sku: prod.sku,
      name: prod.name,
      description: prod.description || '',
      price: prod.price.toString(),
      quantity: prod.quantity,
      reorder_level: prod.reorder_level,
      category_id: prod.category?.id?.toString() || '',
      supplier_id: prod.supplier?.id?.toString() || ''
    });
    setIsEditProductOpen(true);
  };

  // Update Product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        sku: productForm.sku,
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        reorder_level: parseInt(productForm.reorder_level),
        category_id: productForm.category_id ? parseInt(productForm.category_id) : null,
        supplier_id: productForm.supplier_id ? parseInt(productForm.supplier_id) : null
      };

      const res = await fetch(`${API_BASE}/products/${selectedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not update product');
      }

      showAlert('Product updated successfully');
      setIsEditProductOpen(false);
      setSelectedProduct(null);
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Adjust Stock Form Trigger
  const triggerAdjustStock = (prod) => {
    setSelectedProduct(prod);
    setAdjustForm({ quantity: '', reason: 'Stock count correction' });
    setIsAdjustStockOpen(true);
  };

  // Submit Stock Adjustment
  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      const change = parseInt(adjustForm.quantity);
      if (isNaN(change)) throw new Error('Please enter a valid quantity change');

      const res = await fetch(`${API_BASE}/products/${selectedProduct.id}/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity: change,
          reason: adjustForm.reason
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not adjust stock');
      }

      showAlert(`Stock adjusted successfully (${change > 0 ? '+' : ''}${change} units)`);
      setIsAdjustStockOpen(false);
      setSelectedProduct(null);
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? All transaction history for this item will be removed.')) return;
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete product');
      showAlert('Product deleted');
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Create Category
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not create category');
      }

      showAlert('Category created successfully');
      setIsCategoryModalOpen(false);
      setCategoryForm({ name: '', description: '' });
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Delete Category
  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? Products associated with it will lose their category classification.')) return;
    try {
      const res = await fetch(`${API_BASE}/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete category');
      showAlert('Category deleted');
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Create Supplier
  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierForm)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not create supplier');
      }

      showAlert('Supplier created successfully');
      setIsSupplierModalOpen(false);
      setSupplierForm({ name: '', contact_person: '', email: '', phone: '', address: '' });
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Edit Supplier Form Trigger
  const triggerEditSupplier = (supplier) => {
    setSelectedSupplier(supplier);
    setSupplierForm({
      name: supplier.name,
      contact_person: supplier.contact_person || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || ''
    });
    setIsEditSupplierOpen(true);
  };

  // Update Supplier
  const handleUpdateSupplier = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/suppliers/${selectedSupplier.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierForm)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Could not update supplier');
      }

      showAlert('Supplier updated successfully');
      setIsEditSupplierOpen(false);
      setSelectedSupplier(null);
      setSupplierForm({ name: '', contact_person: '', email: '', phone: '', address: '' });
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // Delete Supplier
  const handleDeleteSupplier = async (id) => {
    if (!window.confirm('Are you sure you want to delete this supplier? Products associated with it will lose their supplier reference.')) return;
    try {
      const res = await fetch(`${API_BASE}/suppliers/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete supplier');
      showAlert('Supplier deleted');
      fetchAllData();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  // --- Filtering Logic ---
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === '' || p.category?.id?.toString() === selectedCategory;
    const matchesLowStock = !showLowStockOnly || p.quantity <= p.reorder_level;
    return matchesSearch && matchesCategory && matchesLowStock;
  });

  const lowStockItems = products.filter(p => p.quantity <= p.reorder_level);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-section">
          <Package className="logo-icon" size={28} />
          <span className="logo-text">NexusStock</span>
        </div>
        
        <nav className="nav-links">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard className="nav-item-icon" />
            <span className="nav-text">Dashboard</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package className="nav-item-icon" />
            <span className="nav-text">Products</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            <Tags className="nav-item-icon" />
            <span className="nav-text">Categories</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'suppliers' ? 'active' : ''}`}
            onClick={() => setActiveTab('suppliers')}
          >
            <Users className="nav-item-icon" />
            <span className="nav-text">Suppliers</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            <History className="nav-item-icon" />
            <span className="nav-text">Stock History</span>
          </button>
        </nav>
        
        <div className="sidebar-footer">
          <span>NexusStock v1.0.0</span>
          <span>PostgreSQL Active</span>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        {/* Floating Alert Notifications */}
        {alert && (
          <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999 }}>
            <div className={`alert alert-${alert.type}`}>
              <span>{alert.message}</span>
            </div>
          </div>
        )}

        {/* Header section */}
        <header className="header-container">
          <div className="page-title">
            {activeTab === 'dashboard' && (
              <>
                <h1>Dashboard Overview</h1>
                <p>Real-time analytics and inventory performance indicators.</p>
              </>
            )}
            {activeTab === 'products' && (
              <>
                <h1>Product Catalog</h1>
                <p>Manage, audit, and track SKU inventory items.</p>
              </>
            )}
            {activeTab === 'categories' && (
              <>
                <h1>Categories Settings</h1>
                <p>Organize products into functional departments.</p>
              </>
            )}
            {activeTab === 'suppliers' && (
              <>
                <h1>Partner Suppliers</h1>
                <p>Register, edit, and communicate with supply merchants.</p>
              </>
            )}
            {activeTab === 'transactions' && (
              <>
                <h1>Stock Ledger</h1>
                <p>Historical audit trails of stock modifications.</p>
              </>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary btn-icon-only" onClick={fetchAllData} disabled={loading} title="Sync data">
              <RefreshCw className={loading ? 'animate-spin' : ''} size={18} />
            </button>
            
            {activeTab === 'products' && (
              <button className="btn btn-primary" onClick={() => setIsProductModalOpen(true)}>
                <PackagePlus size={18} /> Add Product
              </button>
            )}
            {activeTab === 'categories' && (
              <button className="btn btn-primary" onClick={() => setIsCategoryModalOpen(true)}>
                <Plus size={18} /> Add Category
              </button>
            )}
            {activeTab === 'suppliers' && (
              <button className="btn btn-primary" onClick={() => setIsSupplierModalOpen(true)}>
                <UserPlus size={18} /> Add Supplier
              </button>
            )}
          </div>
        </header>

        {/* TAB CONTENTS */}

        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Row */}
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-info">
                  <span className="metric-label">Total SKUs</span>
                  <span className="metric-value">{stats.total_products}</span>
                </div>
                <div className="metric-icon-wrapper primary">
                  <Package size={24} />
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-info">
                  <span className="metric-label">Total Valuation</span>
                  <span className="metric-value">${stats.total_stock_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="metric-icon-wrapper success">
                  <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>$</span>
                </div>
              </div>

              <div className="metric-card" style={stats.low_stock_count > 0 ? { border: '1px solid rgba(239, 68, 68, 0.4)' } : {}}>
                <div className="metric-info">
                  <span className="metric-label">Low Stock Alerts</span>
                  <span className="metric-value" style={stats.low_stock_count > 0 ? { color: 'var(--color-danger)' } : {}}>{stats.low_stock_count}</span>
                </div>
                <div className={`metric-icon-wrapper ${stats.low_stock_count > 0 ? 'danger' : 'warning'}`}>
                  <ShieldAlert size={24} />
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-info">
                  <span className="metric-label">Suppliers & Categories</span>
                  <span className="metric-value">{stats.total_suppliers} / {stats.total_categories}</span>
                </div>
                <div className="metric-icon-wrapper info">
                  <Users size={24} />
                </div>
              </div>
            </div>

            {/* Dashboard Sections Grid */}
            <div className="dashboard-sections">
              {/* Recent Transactions List */}
              <div className="card">
                <div className="card-title-section">
                  <h2 className="card-title"><History size={18} /> Recent Stock Activity</h2>
                  <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('transactions')}>
                    View Full Ledger
                  </button>
                </div>
                
                {transactions.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No transaction history recorded.</p>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Timestamp</th>
                          <th>Product</th>
                          <th>Change</th>
                          <th>Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.slice(0, 6).map((tx) => (
                          <tr key={tx.id}>
                            <td>{new Date(tx.timestamp).toLocaleString()}</td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{tx.product?.name || 'Deleted Product'}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SKU: {tx.product?.sku}</span>
                            </td>
                            <td>
                              <span className={`badge ${
                                tx.type === 'STOCK_IN' ? 'badge-success' : 
                                tx.type === 'STOCK_OUT' ? 'badge-danger' : 'badge-info'
                              }`}>
                                {tx.type === 'STOCK_IN' ? '+' : tx.type === 'STOCK_OUT' ? '-' : ''}
                                {tx.quantity}
                              </span>
                            </td>
                            <td>{tx.reason || 'Manual Adjustment'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Low Stock Side-Panel */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-title-section">
                  <h2 className="card-title" style={{ color: stats.low_stock_count > 0 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                    <ShieldAlert size={18} /> Critical Alerts
                  </h2>
                </div>
                
                {lowStockItems.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1, justifyContent: 'center' }}>
                    <span style={{ color: 'var(--color-success)', fontSize: '2.5rem' }}>✓</span>
                    <p style={{ fontWeight: 600 }}>All stock healthy</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>All item levels are currently above reorder limits.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '350px' }}>
                    <div className="alert alert-danger" style={{ padding: '0.75rem', margin: 0 }}>
                      <strong>{lowStockItems.length} items</strong> require restocking attention.
                    </div>
                    {lowStockItems.map(p => (
                      <div 
                        key={p.id} 
                        style={{ 
                          padding: '0.875rem', 
                          border: '1px solid rgba(239, 68, 68, 0.2)', 
                          borderRadius: 'var(--radius-md)', 
                          backgroundColor: 'rgba(239, 68, 68, 0.03)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SKU: {p.sku}</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-danger)' }}>
                            {p.quantity} left
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Limit: {p.reorder_level}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. PRODUCT CATALOG */}
        {activeTab === 'products' && (
          <div className="card">
            {/* Filters Toolbar */}
            <div className="toolbar">
              <div className="search-wrapper">
                <Search className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search by product name or SKU..." 
                  className="form-control search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filter-group">
                <SlidersHorizontal size={16} style={{ color: 'var(--text-secondary)' }} />
                <select 
                  className="form-control"
                  style={{ width: '160px', padding: '0.5rem' }}
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id.toString()}>{c.name}</option>
                  ))}
                </select>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <input 
                    type="checkbox" 
                    checked={showLowStockOnly}
                    onChange={(e) => setShowLowStockOnly(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  Low Stock Only
                </label>
              </div>
            </div>

            {/* Products Table */}
            {filteredProducts.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>No products found matching filters.</p>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product Details</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock Qty</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{p.sku}</td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div>
                          {p.description && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{p.description}</div>}
                          {p.supplier && <div style={{ fontSize: '0.75rem', color: 'var(--color-info)', marginTop: '2px' }}>Supplier: {p.supplier.name}</div>}
                        </td>
                        <td>
                          {p.category ? (
                            <span className="badge badge-secondary">{p.category.name}</span>
                          ) : (
                            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }}>Unassigned</span>
                          )}
                        </td>
                        <td style={{ fontWeight: 600 }}>${p.price.toFixed(2)}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span className={`badge ${p.quantity <= p.reorder_level ? 'badge-danger' : 'badge-success'}`} style={{ width: 'fit-content' }}>
                              {p.quantity} units
                            </span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Threshold: {p.reorder_level}</span>
                          </div>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button className="btn btn-secondary btn-sm" onClick={() => triggerAdjustStock(p)} title="Adjust Stock">
                              Adjust Stock
                            </button>
                            <button className="btn btn-secondary btn-icon-only btn-sm" onClick={() => triggerEditProduct(p)} title="Edit">
                              <Edit size={14} />
                            </button>
                            <button className="btn btn-danger btn-icon-only btn-sm" onClick={() => handleDeleteProduct(p.id)} title="Delete">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. CATEGORIES SETTINGS */}
        {activeTab === 'categories' && (
          <div className="card">
            {categories.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>No categories registered. Add one to start organizing inventory.</p>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th style={{ width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Tag size={14} />
                            {c.name}
                          </div>
                        </td>
                        <td>{c.description || 'No description provided.'}</td>
                        <td>
                          <button className="btn btn-danger btn-icon-only btn-sm" onClick={() => handleDeleteCategory(c.id)} title="Delete Category">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. PARTNER SUPPLIERS */}
        {activeTab === 'suppliers' && (
          <div className="card">
            {suppliers.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>No suppliers registered. Record supply sources for SKU ordering.</p>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Supplier Details</th>
                      <th>Contact Person</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliers.map(s => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                        <td>{s.contact_person || '-'}</td>
                        <td>{s.email || '-'}</td>
                        <td>{s.phone || '-'}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.address || '-'}</td>
                        <td>
                          <div className="actions-cell">
                            <button className="btn btn-secondary btn-icon-only btn-sm" onClick={() => triggerEditSupplier(s)} title="Edit Supplier">
                              <Edit size={14} />
                            </button>
                            <button className="btn btn-danger btn-icon-only btn-sm" onClick={() => handleDeleteSupplier(s.id)} title="Delete Supplier">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 5. TRANSACTION HISTORIES */}
        {activeTab === 'transactions' && (
          <div className="card">
            {transactions.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>No transactions recorded. Adjust a product's stock to log changes.</p>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Date / Time</th>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Movement Type</th>
                      <th>Quantity</th>
                      <th>Reason / Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(tx => (
                      <tr key={tx.id}>
                        <td>{new Date(tx.timestamp).toLocaleString()}</td>
                        <td style={{ fontWeight: 600 }}>{tx.product?.name || 'Deleted Product'}</td>
                        <td style={{ fontFamily: 'monospace' }}>{tx.product?.sku || '-'}</td>
                        <td>
                          <span className={`badge ${
                            tx.type === 'STOCK_IN' ? 'badge-success' : 
                            tx.type === 'STOCK_OUT' ? 'badge-danger' : 'badge-info'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {tx.type === 'STOCK_IN' ? '+' : tx.type === 'STOCK_OUT' ? '-' : ''}
                          {tx.quantity}
                        </td>
                        <td>{tx.reason || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================= MODALS ================= */}

        {/* 1. Modal: Add Product */}
        {isProductModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Create New Inventory Product</h3>
                <button className="modal-close" onClick={() => setIsProductModalOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleCreateProduct}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">SKU (Unique Item Code) *</label>
                    <input 
                      type="text" required placeholder="e.g. ELEC-MOU01" className="form-control"
                      value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Product Name *</label>
                    <input 
                      type="text" required placeholder="e.g. Wireless Mouse" className="form-control"
                      value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    rows="2" placeholder="Item technical specifications or layout" className="form-control"
                    value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Unit Price ($ USD) *</label>
                    <input 
                      type="number" step="0.01" min="0.01" required placeholder="19.99" className="form-control"
                      value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Initial Stock Qty</label>
                    <input 
                      type="number" min="0" className="form-control"
                      value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Reorder Warning Threshold</label>
                    <input 
                      type="number" min="0" className="form-control"
                      value={productForm.reorder_level} onChange={e => setProductForm({...productForm, reorder_level: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department Category</label>
                    <select 
                      className="form-control"
                      value={productForm.category_id} onChange={e => setProductForm({...productForm, category_id: e.target.value})}
                    >
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Supplier Partner</label>
                  <select 
                    className="form-control"
                    value={productForm.supplier_id} onChange={e => setProductForm({...productForm, supplier_id: e.target.value})}
                  >
                    <option value="">Select Supplier</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsProductModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Product</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. Modal: Edit Product */}
        {isEditProductOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Edit Product Details</h3>
                <button className="modal-close" onClick={() => setIsEditProductOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleUpdateProduct}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">SKU (Unique Item Code)</label>
                    <input 
                      type="text" required className="form-control"
                      value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Product Name</label>
                    <input 
                      type="text" required className="form-control"
                      value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    rows="2" className="form-control"
                    value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Unit Price ($ USD)</label>
                    <input 
                      type="number" step="0.01" min="0.01" required className="form-control"
                      value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Reorder Warning Threshold</label>
                    <input 
                      type="number" min="0" className="form-control"
                      value={productForm.reorder_level} onChange={e => setProductForm({...productForm, reorder_level: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Department Category</label>
                    <select 
                      className="form-control"
                      value={productForm.category_id} onChange={e => setProductForm({...productForm, category_id: e.target.value})}
                    >
                      <option value="">None / Unassigned</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supplier Partner</label>
                    <select 
                      className="form-control"
                      value={productForm.supplier_id} onChange={e => setProductForm({...productForm, supplier_id: e.target.value})}
                    >
                      <option value="">None / Unassigned</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsEditProductOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Update Product</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. Modal: Adjust Stock */}
        {isAdjustStockOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Adjust Product Stock Level</h3>
                <button className="modal-close" onClick={() => setIsAdjustStockOpen(false)}><X size={18} /></button>
              </div>
              <div style={{ marginBottom: '1.25rem' }}>
                <p>Adjusting stock for: <strong>{selectedProduct?.name}</strong></p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Current stock quantity: <span className="badge badge-secondary">{selectedProduct?.quantity} units</span></p>
              </div>
              <form onSubmit={handleAdjustStock}>
                <div className="form-group">
                  <label className="form-label">Quantity Change *</label>
                  <input 
                    type="number" required placeholder="Use positive for intake (e.g. 10), negative for sales/removal (e.g. -5)" className="form-control"
                    value={adjustForm.quantity} onChange={e => setAdjustForm({...adjustForm, quantity: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Reason / Reference *</label>
                  <input 
                    type="text" required placeholder="e.g. Monthly Inventory Count, Purchase Order #302, Defective Unit Removal" className="form-control"
                    value={adjustForm.reason} onChange={e => setAdjustForm({...adjustForm, reason: e.target.value})}
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsAdjustStockOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Apply Adjustment</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 4. Modal: Add Category */}
        {isCategoryModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Create Product Category</h3>
                <button className="modal-close" onClick={() => setIsCategoryModalOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleCreateCategory}>
                <div className="form-group">
                  <label className="form-label">Category Name *</label>
                  <input 
                    type="text" required placeholder="e.g. Accessories" className="form-control"
                    value={categoryForm.name} onChange={e => setCategoryForm({...categoryForm, name: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    rows="3" placeholder="Category purpose or classification rules" className="form-control"
                    value={categoryForm.description} onChange={e => setCategoryForm({...categoryForm, description: e.target.value})}
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsCategoryModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Category</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 5. Modal: Add Supplier */}
        {isSupplierModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Add Supplier Partner</h3>
                <button className="modal-close" onClick={() => setIsSupplierModalOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleCreateSupplier}>
                <div className="form-group">
                  <label className="form-label">Supplier Merchant Name *</label>
                  <input 
                    type="text" required placeholder="e.g. Acme Corp Wholesale" className="form-control"
                    value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Contact Person Name</label>
                    <input 
                      type="text" placeholder="John Miller" className="form-control"
                      value={supplierForm.contact_person} onChange={e => setSupplierForm({...supplierForm, contact_person: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Support Email</label>
                    <input 
                      type="email" placeholder="support@acme.com" className="form-control"
                      value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Connection</label>
                  <input 
                    type="text" placeholder="+1 (555) 012-3456" className="form-control"
                    value={supplierForm.phone} onChange={e => setSupplierForm({...supplierForm, phone: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Warehouse Address</label>
                  <input 
                    type="text" placeholder="123 Industrial Rd, Suite A, Chicago, IL" className="form-control"
                    value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})}
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsSupplierModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Supplier</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 6. Modal: Edit Supplier */}
        {isEditSupplierOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">Edit Supplier Details</h3>
                <button className="modal-close" onClick={() => setIsEditSupplierOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleUpdateSupplier}>
                <div className="form-group">
                  <label className="form-label">Supplier Merchant Name</label>
                  <input 
                    type="text" required className="form-control"
                    value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Contact Person Name</label>
                    <input 
                      type="text" className="form-control"
                      value={supplierForm.contact_person} onChange={e => setSupplierForm({...supplierForm, contact_person: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Support Email</label>
                    <input 
                      type="email" className="form-control"
                      value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Connection</label>
                  <input 
                    type="text" className="form-control"
                    value={supplierForm.phone} onChange={e => setSupplierForm({...supplierForm, phone: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Warehouse Address</label>
                  <input 
                    type="text" className="form-control"
                    value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})}
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsEditSupplierOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Update Supplier</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
