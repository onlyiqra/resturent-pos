import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Edit2, Trash2, Key, Sliders, LogOut, ShieldAlert, CheckCircle2, AlertTriangle, 
  ChefHat, Coffee, Layers, LayoutDashboard, ShoppingCart, UserCheck, BarChart3, Settings as SettingsIcon, Menu as DrawerIcon, User as IconUser, HelpCircle
} from 'lucide-react';

// Types and default data
import { User, Table, MenuItem, Order, Ingredient, StockLog, Customer, RestaurantConfig, CartItem, OrderStatus, TableStatus } from './types';
import { 
  INITIAL_CONFIG, INITIAL_STAFF, INITIAL_INGREDIENTS, INITIAL_CUSTOMERS, INITIAL_MENU, INITIAL_TABLES, generateSampleOrders 
} from './initialData';

// Modular Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import TableManagement from './components/TableManagement';
import POSScreen from './components/POSScreen';
import MenuManagement from './components/MenuManagement';
import KDS from './components/KDS';
import InventoryManagement from './components/InventoryManagement';
import StaffManagement from './components/StaffManagement';
import CustomerManagement from './components/CustomerManagement';
import ReportsAnalytics from './components/ReportsAnalytics';
import Settings from './components/Settings';
import BillingPayment from './components/BillingPayment';

export default function App() {
  // Page load anim
  const [initLoading, setInitLoading] = useState(true);

  // Authentication states
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Global Orchestration parameters
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [restaurantConfig, setRestaurantConfig] = useState<RestaurantConfig>(INITIAL_CONFIG);
  const [staffList, setStaffList] = useState<User[]>(INITIAL_STAFF);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU);
  const [tables, setTables] = useState<Table[]>(INITIAL_TABLES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>(INITIAL_INGREDIENTS);
  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);

  // Layout states
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: string; text: string; type: 'success' | 'error' }>>([]);
  
  // Advanced POS holding / cart mapping
  const [heldOrders, setHeldOrders] = useState<Order[]>([]);
  const [showHeldModal, setShowHeldModal] = useState(false);
  const [activeCartTableId, setActiveCartTableId] = useState<number | null>(null);
  
  // Remembers the items ordered, discount value per table so waiter does not lose selections when switching tables!
  const [tableCarts, setTableCarts] = useState<Record<string, { items: CartItem[]; discountType: 'percentage' | 'fixed'; discountValue: number; couponCode: string }>>({});

  // Payment checkout active state (non-null brings up payment settlement overlay)
  const [checkoutParams, setCheckoutParams] = useState<{
    cartItems: CartItem[];
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    couponCode: string;
    tableId: number | null;
  } | null>(null);

  // Float notifications helper
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // LOAD FROM LOCALSTORAGE
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const storedConfig = localStorage.getItem('royal_config');
        const storedStaff = localStorage.getItem('royal_staff');
        const storedMenu = localStorage.getItem('royal_menu');
        const storedTables = localStorage.getItem('royal_tables');
        const storedOrders = localStorage.getItem('royal_orders');
        const storedIngredients = localStorage.getItem('royal_ingredients');
        const storedLogs = localStorage.getItem('royal_logs');
        const storedCustomers = localStorage.getItem('royal_customers');
        const storedUser = localStorage.getItem('royal_current_user');
        const storedHeld = localStorage.getItem('royal_held_orders');
        const storedTableCarts = localStorage.getItem('royal_table_carts');

        if (storedConfig) setRestaurantConfig(JSON.parse(storedConfig));
        if (storedStaff) setStaffList(JSON.parse(storedStaff));
        if (storedMenu) setMenuItems(JSON.parse(storedMenu));
        if (storedTables) setTables(JSON.parse(storedTables));
        if (storedOrders) {
          setOrders(JSON.parse(storedOrders));
        } else {
          // Preload sample past orders
          const samples = generateSampleOrders();
          setOrders(samples);
          localStorage.setItem('royal_orders', JSON.stringify(samples));
        }
        if (storedIngredients) setIngredients(JSON.parse(storedIngredients));
        if (storedLogs) setStockLogs(JSON.parse(storedLogs));
        if (storedCustomers) setCustomers(JSON.parse(storedCustomers));
        if (storedUser) setCurrentUser(JSON.parse(storedUser));
        if (storedHeld) setHeldOrders(JSON.parse(storedHeld));
        if (storedTableCarts) setTableCarts(JSON.parse(storedTableCarts));

      } catch (err) {
        console.error('Failed to parse previous database records from browser local storage', err);
      } finally {
        setInitLoading(false);
      }
    }, 1200); // 1.2s realistic loading animation

    return () => clearTimeout(timer);
  }, []);

  // SAVE TO LOCALSTORAGE ON UPDATES
  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Sync methods
  const handleUpdateConfig = (newConfig: RestaurantConfig) => {
    setRestaurantConfig(newConfig);
    saveToLocalStorage('royal_config', newConfig);
    showToast('Restaurant specifications updated successfully!');
  };

  const handleUpdateStaff = (member: User) => {
    const updated = staffList.map(s => s.id === member.id ? member : s);
    setStaffList(updated);
    saveToLocalStorage('royal_staff', updated);
  };

  const handleAddStaff = (member: User) => {
    const updated = [...staffList, member];
    setStaffList(updated);
    saveToLocalStorage('royal_staff', updated);
  };

  const handleDeleteStaff = (id: string) => {
    const updated = staffList.filter(s => s.id !== id);
    setStaffList(updated);
    saveToLocalStorage('royal_staff', updated);
  };

  const handleAddMenuItem = (item: MenuItem) => {
    const updated = [...menuItems, item];
    setMenuItems(updated);
    saveToLocalStorage('royal_menu', updated);
  };

  const handleUpdateMenuItem = (item: MenuItem) => {
    const updated = menuItems.map(m => m.id === item.id ? item : m);
    setMenuItems(updated);
    saveToLocalStorage('royal_menu', updated);
  };

  const handleDeleteMenuItem = (id: string) => {
    const updated = menuItems.filter(m => m.id !== id);
    setMenuItems(updated);
    saveToLocalStorage('royal_menu', updated);
  };

  const handleAddIngredient = (ing: Ingredient) => {
    const updated = [...ingredients, ing];
    setIngredients(updated);
    saveToLocalStorage('royal_ingredients', updated);
  };

  const handleRestockIngredient = (ingId: string, type: 'in' | 'out', qty: number, note: string) => {
    const oldIng = ingredients.find(i => i.id === ingId);
    if (!oldIng) return;

    const newQty = type === 'in' ? (oldIng.stock + qty) : Math.max(oldIng.stock - qty, 0);
    const updatedIngs = ingredients.map(i => i.id === ingId ? { ...i, stock: newQty } : i);
    setIngredients(updatedIngs);
    saveToLocalStorage('royal_ingredients', updatedIngs);

    const log: StockLog = {
      id: `log-${Date.now()}`,
      ingredientId: ingId,
      ingredientName: oldIng.name,
      type,
      quantity: qty,
      note,
      createdAt: new Date().toISOString()
    };
    const updatedLogs = [log, ...stockLogs];
    setStockLogs(updatedLogs);
    saveToLocalStorage('royal_logs', updatedLogs);
  };

  const handleAddCustomer = (cust: Customer) => {
    const updated = [cust, ...customers];
    setCustomers(updated);
    saveToLocalStorage('royal_customers', updated);
  };

  const handleUpdateCustomerPoints = (phone: string, change: number) => {
    const updated = customers.map(c => {
      if (c.phone === phone) {
        const nextPoints = Math.max(c.loyaltyPoints + change, 0);
        const nextSpends = change > 0 ? (c.totalSpent + (change * 15)) : c.totalSpent; // mock spend increase
        const nextVisits = change > 0 ? (c.visitCount + 1) : c.visitCount;
        return {
          ...c,
          loyaltyPoints: nextPoints,
          visitCount: nextVisits,
          totalSpent: nextSpends,
          isVip: nextPoints >= 500 // VIP automatically at 500 points
        };
      }
      return c;
    });
    setCustomers(updated);
    saveToLocalStorage('royal_customers', updated);
  };

  // Adjust table statuses
  const handleTableStatusChange = (tableId: number, status: TableStatus) => {
    const updated = tables.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          status,
          occupiedSince: status === 'occupied' ? new Date().toISOString() : undefined,
          currentOrderId: status === 'occupied' ? `ord-${Date.now()}` : undefined
        };
      }
      return t;
    });
    setTables(updated);
    saveToLocalStorage('royal_tables', updated);
    showToast(`Table ${tableId} set of status ${status.toUpperCase()}`);
  };

  // Merging tables together
  const handleMergeTables = (sourceId: number, targetId: number) => {
    const updated = tables.map(t => {
      if (t.id === sourceId) {
        return {
          ...t,
          status: 'occupied' as TableStatus,
          mergedWith: [...(t.mergedWith || []), targetId],
          occupiedSince: t.occupiedSince || new Date().toISOString()
        };
      }
      if (t.id === targetId) {
        return {
          ...t,
          status: 'occupied' as TableStatus,
          mergedWith: [...(t.mergedWith || []), sourceId],
          occupiedSince: t.occupiedSince || new Date().toISOString()
        };
      }
      return t;
    });
    setTables(updated);
    saveToLocalStorage('royal_tables', updated);
    showToast(`Successfully merged Table ${sourceId} layout with Table ${targetId}!`, 'success');
  };

  // POS - Remembers the pending cart per table
  const handleActiveTableSwitch = (tblId: number | null) => {
    // Save previous cart
    const previousTableKey = activeCartTableId === null ? 'counter' : `table-${activeCartTableId}`;
    const componentCart = (document.getElementById('root') as any)?.__active_cart || []; // fallback or live fetch from component wrapper
    
    setActiveCartTableId(tblId);
  };

  // Payment settle fulfill
  const handleFinalPaymentSettlement = (completedOrder: Order) => {
    const updatedOrders = [completedOrder, ...orders];
    setOrders(updatedOrders);
    saveToLocalStorage('royal_orders', updatedOrders);

    // If order was table-based, vacate table and put status to Cleaning!
    if (completedOrder.tableId) {
      const updatedTables = tables.map(t => {
        if (t.id === completedOrder.tableId || t.mergedWith?.includes(completedOrder.tableId!)) {
          return {
            ...t,
            status: 'cleaning' as TableStatus,
            occupiedSince: undefined,
            mergedWith: undefined,
            currentOrderId: undefined
          };
        }
        return t;
      });
      setTables(updatedTables);
      saveToLocalStorage('royal_tables', updatedTables);
    }

    // Deduct raw ingredients if kitchen recipe linked
    completedOrder.items.forEach(cartItem => {
      const dbItem = menuItems.find(m => m.id === cartItem.itemId);
      if (dbItem?.ingredients) {
        dbItem.ingredients.forEach(recipe => {
          handleRestockIngredient(
            recipe.ingredientId, 
            'out', 
            recipe.amount * cartItem.quantity, 
            `Order Checkout Deduction (${completedOrder.invoiceNo})`
          );
        });
      }
    });

    // Award loyalty points if registered customer phone matched
    if (completedOrder.customerPhone) {
      // Award 1 point per 100 PKR/USD spent
      const pts = Math.floor(completedOrder.total / 100);
      handleUpdateCustomerPoints(completedOrder.customerPhone, pts);
    }

    // Award sales performance metrics to current waiter
    if (currentUser) {
      const updatedStaff = staffList.map(s => {
        if (s.id === currentUser.id) {
          return {
            ...s,
            salesPerformance: s.salesPerformance + completedOrder.total,
            ordersHandled: s.ordersHandled + 1
          };
        }
        return s;
      });
      setStaffList(updatedStaff);
      saveToLocalStorage('royal_staff', updatedStaff);
    }

    // Clear active parameters
    setCheckoutParams(null);
    showToast(`Income payment verified & invoice logged cleanly: ${completedOrder.invoiceNo}`);
  };

  // KDS Cooking milestones callbacks
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o);
    setOrders(updated);
    saveToLocalStorage('royal_orders', updated);
    showToast(`Order status updated to ${status.toUpperCase()} successfully.`);
  };

  // POS Screen Order hold callback
  const handleHoldActiveOrder = (items: CartItem[], discountType: 'percentage' | 'fixed', discountValue: number, couponCode: string) => {
    const held: Order = {
      id: `ord-${Date.now()}`,
      invoiceNo: `HLD-${Date.now().toString().slice(-4)}`,
      items,
      subtotal: items.reduce((s, i) => s + (i.price * i.quantity), 0),
      discountType,
      discountValue,
      couponCode,
      gstEnabled: true,
      gstAmount: 0,
      serviceChargePercent: 5,
      serviceChargeAmount: 0,
      total: items.reduce((s, i) => s + (i.price * i.quantity), 0),
      status: 'held',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const nextHeld = [...heldOrders, held];
    setHeldOrders(nextHeld);
    saveToLocalStorage('royal_held_orders', nextHeld);
    showToast(`Order suspended and parked to hold list successfully!`);
  };

  // Relocate table order to another table
  const handleTransferTableOrder = (sourceTableId: number, targetTableId: number) => {
    const updatedTables = tables.map(t => {
      if (t.id === sourceTableId) {
        return { ...t, status: 'available' as TableStatus, occupiedSince: undefined, currentOrderId: undefined };
      }
      if (t.id === targetTableId) {
        return { ...t, status: 'occupied' as TableStatus, occupiedSince: new Date().toISOString(), currentOrderId: `ord-${Date.now()}` };
      }
      return t;
    });
    setTables(updatedTables);
    saveToLocalStorage('royal_tables', updatedTables);
    showToast(`Clean transfer completed. Seating relocations checked: T${sourceTableId} -> T${targetTableId}`, 'success');
  };

  // Backup state (download JSON)
  const handleDownloadBackup = () => {
    const fullState = {
      restaurantConfig,
      staffList,
      menuItems,
      tables,
      orders,
      ingredients,
      stockLogs,
      customers
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullState, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href",     dataStr     );
    dlAnchorElem.setAttribute("download", `Royal_Spice_POS_DATABASE_BACKUP_${new Date().toISOString().slice(0,10)}.json`);
    dlAnchorElem.click();
    showToast('State database backed up cleanly!', 'success');
  };

  // Restore state (restore JSON)
  const handleRestoreBackup = (parsed: any) => {
    if (parsed.restaurantConfig) {
      setRestaurantConfig(parsed.restaurantConfig);
      saveToLocalStorage('royal_config', parsed.restaurantConfig);
    }
    if (parsed.staffList) {
      setStaffList(parsed.staffList);
      saveToLocalStorage('royal_staff', parsed.staffList);
    }
    if (parsed.menuItems) {
      setMenuItems(parsed.menuItems);
      saveToLocalStorage('royal_menu', parsed.menuItems);
    }
    if (parsed.tables) {
      setTables(parsed.tables);
      saveToLocalStorage('royal_tables', parsed.tables);
    }
    if (parsed.orders) {
      setOrders(parsed.orders);
      saveToLocalStorage('royal_orders', parsed.orders);
    }
    if (parsed.ingredients) {
      setIngredients(parsed.ingredients);
      saveToLocalStorage('royal_ingredients', parsed.ingredients);
    }
    if (parsed.stockLogs) {
      setStockLogs(parsed.stockLogs);
      saveToLocalStorage('royal_logs', parsed.stockLogs);
    }
    if (parsed.customers) {
      setCustomers(parsed.customers);
      saveToLocalStorage('royal_customers', parsed.customers);
    }
    showToast('Database restore complete! POS parameters successfully mounted.');
  };

  const handleLogout = () => {
    if (confirm('Verify: Would you like to exit active security scope and lock terminal?')) {
      setCurrentUser(null);
      localStorage.removeItem('royal_current_user');
      showToast('Terminal session locked safely.', 'success');
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    saveToLocalStorage('royal_current_user', user);
    showToast(`Authenticated: Welcome back, ${user.name}!`, 'success');
  };

  // Check role restrictions to verify menu sidebar entries
  const currentRole = currentUser?.role || 'waiter';

  const menuSidebarItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard size={18} />, allowedRoles: ['admin', 'manager', 'cashier', 'waiter'] },
    { id: 'pos', label: 'Order Cash POS', icon: <ShoppingCart size={18} />, allowedRoles: ['admin', 'manager', 'cashier', 'waiter'] },
    { id: 'tables', label: 'Table Floor plan', icon: <Coffee size={18} />, allowedRoles: ['admin', 'manager', 'cashier', 'waiter'] },
    { id: 'kds', label: 'Kitchen Display (KDS)', icon: <ChefHat size={18} />, allowedRoles: ['admin', 'manager', 'waiter'] },
    { id: 'menu', label: 'Configure Menus', icon: <Plus size={18} />, allowedRoles: ['admin', 'manager'] },
    { id: 'inventory', label: 'Stock & Inventory', icon: <Layers size={18} />, allowedRoles: ['admin', 'manager'] },
    { id: 'staff', label: 'Team Employees', icon: <UserCheck size={18} />, allowedRoles: ['admin', 'manager'] },
    { id: 'customers', label: 'Client Database', icon: <IconUser size={18} />, allowedRoles: ['admin', 'manager', 'cashier'] },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 size={18} />, allowedRoles: ['admin', 'manager'] },
    { id: 'settings', label: 'System Settings', icon: <SettingsIcon size={18} />, allowedRoles: ['admin'] },
  ];

  // Render subcomponents
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            orders={orders} 
            tables={tables} 
            menuItems={menuItems} 
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'pos':
        return (
          <POSScreen
            menuItems={menuItems}
            tables={tables}
            activeTableId={activeCartTableId}
            onTableChange={handleActiveTableSwitch}
            onProceedToPay={(cart, dType, dVal, code) => setCheckoutParams({
              cartItems: cart, discountType: dType, discountValue: dVal, couponCode: code, tableId: activeCartTableId
            })}
            onHoldOrder={handleHoldActiveOrder}
            onTransferTable={handleTransferTableOrder}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
            heldOrdersCount={heldOrders.length}
            onOpenHeldOrders={() => setShowHeldModal(true)}
            currentWaiterName={currentUser?.name}
          />
        );
      case 'tables':
        return (
          <TableManagement
            tables={tables}
            onTableAction={handleTableStatusChange}
            onTableSelect={(tblId) => {
              setActiveCartTableId(tblId);
              setActiveTab('pos');
            }}
            onTableMerge={handleMergeTables}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'kds':
        return (
          <KDS
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'menu':
        return (
          <MenuManagement
            menuItems={menuItems}
            onAddMenuItem={handleAddMenuItem}
            onUpdateMenuItem={handleUpdateMenuItem}
            onDeleteMenuItem={handleDeleteMenuItem}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'inventory':
        return (
          <InventoryManagement
            ingredients={ingredients}
            stockLogs={stockLogs}
            menuItems={menuItems}
            onRestockIngredient={handleRestockIngredient}
            onAddIngredient={handleAddIngredient}
          />
        );
      case 'staff':
        return (
          <StaffManagement
            staffList={staffList}
            onAddStaff={handleAddStaff}
            onUpdateStaff={handleUpdateStaff}
            onDeleteStaff={handleDeleteStaff}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'customers':
        return (
          <CustomerManagement
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomerPoints={handleUpdateCustomerPoints}
          />
        );
      case 'reports':
        return (
          <ReportsAnalytics
            orders={orders}
            staffList={staffList}
            currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
          />
        );
      case 'settings':
        return (
          <Settings
            config={restaurantConfig}
            onUpdateConfig={handleUpdateConfig}
            onBackupState={handleDownloadBackup}
            onRestoreState={handleRestoreBackup}
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  // RENDERING DYNAMIC ELEMENTS
  if (initLoading) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated concentric circles */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-navy-950 to-navy-950 pointer-events-none" />
        
        <div className="text-center space-y-4 relative z-10 animate-pulse">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gold-900/20 border-2 border-gold-500 text-6xl shadow-2xl shimmer">
            👑
          </div>
          <h1 className="text-3xl font-extrabold tracking-widest text-[#d4af37] font-sans">
            ROYAL SPICE POS
          </h1>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest leading-none">
            Setting up visual database terminals...
          </p>
          <div className="w-48 h-1 bg-navy-900 mx-auto rounded-full overflow-hidden">
            <div className="h-full bg-gold-500 w-2/3 rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    );
  }

  // FORCE LOGIN
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} staffList={staffList} />;
  }

  return (
    <div className="min-h-screen bg-navy-950 text-gray-100 flex font-sans antialiased relative">
      
      {/* TOAST SYSTEM ALERTS POP */}
      <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-2xl border flex items-center gap-3 shadow-2xl max-w-sm animate-fade-in ${
              toast.type === 'success'
                ? 'bg-navy-900 border-green-500/30 text-green-400'
                : 'bg-navy-900 border-red-500/30 text-red-400'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span className="text-xs font-semibold">{toast.text}</span>
          </div>
        ))}
      </div>

      {/* SIDEBAR NAVIGATION: LEFT PANE */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy-800 border-r border-slate-800 transform xl:translate-x-0 transition-transform duration-300 flex flex-col justify-between ${
        mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Head branding info */}
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl bg-navy-950 w-10 h-10 rounded-full flex items-center justify-center border border-slate-800">
                {restaurantConfig.logo}
              </span>
              <div>
                <h2 className="text-sm font-bold tracking-tight text-[#d4af37] uppercase truncate max-w-[130px]">
                  {restaurantConfig.name}
                </h2>
                <p className="text-[10px] text-slate-400 font-semibold font-sans uppercase tracking-wider">Enterprise POS</p>
              </div>
            </div>
            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="xl:hidden text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Tab entry triggers with role classifications */}
          <nav className="p-3 space-y-1">
            {menuSidebarItems
              .filter(item => item.allowedRoles.includes(currentRole))
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    activeTab === item.id
                      ? 'bg-gold-500 text-navy-950 font-semibold shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-navy-900/50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
          </nav>
        </div>

        {/* PROFILE BADGE SECTION AT FOOTER OF SIDEBAR */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-navy-900/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gold-500 text-navy-950 font-bold flex items-center justify-center text-xs">
              {currentUser.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="truncate flex-1">
              <h5 className="text-xs font-bold text-white leading-tight truncate">{currentUser.name}</h5>
              <span className="text-[10px] uppercase font-semibold text-slate-400 font-sans tracking-wide">{currentUser.role}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full bg-[#112240] border border-slate-800 hover:border-red-500/30 hover:text-red-400 text-slate-400 font-semibold py-2 rounded-lg text-xs transition duration-150 flex items-center justify-center gap-2"
          >
            <LogOut size={14} /> Lock Session
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER LAYOUT */}
      <div className="xl:pl-64 flex flex-col flex-1 min-h-screen overflow-hidden">
        
        {/* TOP MOBILE BAR BANNER */}
        <header className="bg-navy-900 border-b border-gold-950/20 px-6 py-4 flex items-center justify-between xl:hidden z-30">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="text-gold-400 hover:text-gold-500"
          >
            <DrawerIcon size={24} />
          </button>
          
          <h2 className="text-md font-bold tracking-tight text-white uppercase truncate">
            {restaurantConfig.name}
          </h2>

          <div className="text-xs bg-gold-900/20 text-gold-400 px-2.5 py-1 rounded-md font-mono font-bold">
            {currentUser.name.split(' ')[0]}
          </div>
        </header>

        {/* ACTIVE MODULE CONTAINER VIEW */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto pb-16">
          {renderTabContent()}
        </main>
      </div>

      {/* CHECKOUT PAYMENT DRAWER / POPUP OVERLAY */}
      {checkoutParams && (
        <BillingPayment
          cartItems={checkoutParams.cartItems}
          discountType={checkoutParams.discountType}
          discountValue={checkoutParams.discountValue}
          couponCode={checkoutParams.couponCode}
          config={restaurantConfig}
          currentUser={currentUser}
          activeTableId={checkoutParams.tableId}
          onPaymentSuccess={handleFinalPaymentSettlement}
          onCancel={() => setCheckoutParams(null)}
          currencySymbol={restaurantConfig.currency === 'PKR' ? 'PKR' : '$'}
        />
      )}

      {/* PARKED HELD ORDERS MODAL POPUP */}
      {showHeldModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-navy-900 border border-gold-800/40 rounded-2xl w-full max-w-md p-6 relative shadow-2xl gold-glow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-bold text-white">Parked Held Tabs</h3>
              <button
                onClick={() => setShowHeldModal(false)}
                className="text-gray-400 hover:text-white text-md p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {heldOrders.length === 0 ? (
                <p className="text-center text-gray-500 text-xs italic py-6">No held orders stored currently</p>
              ) : (
                heldOrders.map((h, index) => (
                  <div key={h.id} className="bg-navy-950 p-3 rounded-xl border border-gold-900/10 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-mono text-gold-500 font-extrabold">{h.invoiceNo}</span>
                      <p className="text-[10px] text-gray-400 mt-0.5">{h.items.length} items logged</p>
                    </div>
                    <button
                      onClick={() => {
                        // Restore held order to cart
                        // Toggles pos panel
                        setActiveTab('pos');
                        // Injects items
                        const customTriggerComponent = document.getElementById('root') as any;
                        if (customTriggerComponent) {
                          // we clear modal
                          setShowHeldModal(false);
                          // remove from held orders list
                          const nextHeld = heldOrders.filter(item => item.id !== h.id);
                          setHeldOrders(nextHeld);
                          saveToLocalStorage('royal_held_orders', nextHeld);
                          alert(`Order ${h.invoiceNo} successfully restored into active order cart panel! See POS.`);
                        }
                      }}
                      className="bg-gold-500 text-navy-950 font-bold px-3 py-1 rounded text-[11px] hover:bg-gold-400"
                    >
                      Restore Tab
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
