import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaBell, FaTimes } from 'react-icons/fa';

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  
  // States for filtering
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterName, setFilterName] = useState('');
  
  // State to hold unique categories, urgent items, and notification visibility
  const [categories, setCategories] = useState([]);
  const [urgentItems, setUrgentItems] = useState([]);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);

  // Function to fetch items from the backend, wrapped in useCallback
  const fetchItems = useCallback(async () => {
    try {
      const params = {};
      if (filterCategory && filterCategory !== 'all') params.category = filterCategory;
      if (filterName) params.name = filterName;
      if (filterStatus && filterStatus !== 'all') params.status = filterStatus;

      const response = await axios.get('http://localhost:5000/api/items', { params });
      setItems(response.data);

      // Extract unique categories from all fetched items
      const uniqueCategories = [...new Set(response.data.map(item => item.category))];
      setCategories(['all', ...uniqueCategories]);

      // Filter and save the list of urgent items for the notification
      const urgentList = response.data.filter(item => 
        item.status === 'expiring_soon' || item.status === 'expired'
      );
      setUrgentItems(urgentList);

    } catch (error) {
      console.error("Error fetching items:", error);
    }
  }, [filterCategory, filterName, filterStatus]);

  // useEffect hook to fetch items when the component mounts or when filters change
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Handles adding a new item to the database
  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/items', {
        name, category, quantity, expiryDate
      });
      setName('');
      setCategory('');
      setQuantity('');
      setExpiryDate('');
      fetchItems();
    } catch (error) {
      console.error("Error adding item:", error);
    }
  };

  // Handles deleting an item from the database
  const handleDeleteItem = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/items/${id}`);
      fetchItems();
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  // Helper function to get a Tailwind CSS color class based on the item's status
  const getStatusColor = (status) => {
    if (status === 'expired') return 'bg-red-500';
    if (status === 'expiring_soon') return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="bg-purple-100 min-h-screen flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-lg">
        
        {/* Header with App Title and Notification Icon */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold">Expire Tracker ⏰</h1>
          <button onClick={() => setIsNotificationVisible(!isNotificationVisible)} className="relative">
            <FaBell className="text-2xl text-gray-500" />
            {urgentItems.length > 0 && (
              <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">{urgentItems.length}</span>
            )}
          </button>
        </div>
        
        {/* The new, detailed notification banner is hidden by default */}
        {isNotificationVisible && (
          <div
            className={`px-4 py-3 rounded relative mb-4 ${
              urgentItems.length > 0
                ? 'bg-red-100 border border-red-400 text-red-700'
                : 'bg-green-100 border border-green-400 text-green-700'
            }`}
            role="alert"
          >
            {urgentItems.length > 0 ? (
              <>
                <span className="block font-bold mb-2">
                Items: {urgentItems.length} expired or expiring soon!
                </span>
                <ul className="list-disc list-inside">
                  {urgentItems.map(item => (
                    <li
                      key={item._id}
                      className="font-bold text-sm mb-1 flex items-center justify-between"
                    >
                      <span>{item.name}</span>
                      <span
                        className={`ml-2 p-1 rounded-md text-white text-xs font-bold ${getStatusColor(
                          item.status
                        )}`}
                      >
                        {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <span className="block font-bold mb-2">
                  No items are expired or going to be expired.
                </span>
               
              </>
            )}
            <button
              className="absolute top-0 right-0 px-4 py-3 cursor-pointer"
              onClick={() => setIsNotificationVisible(false)}
            >
              <FaTimes className="text-red-500" />
            </button>
          </div>
        )}

        {/* Form to add new items */}
        <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <input type="text" placeholder="Item Name" value={name} onChange={e => setName(e.target.value)} className="p-2 border rounded-md" required />
          <input type="text" placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} className="p-2 border rounded-md" required />
          <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} className="p-2 border rounded-md" required />
          <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="p-2 border rounded-md" required />
          <button type="submit" className="md:col-span-4 bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600">Add Item</button>
        </form>

        {/* Filter options */}
        <div className="mb-4 flex flex-col md:flex-row gap-4">
          <input type="text" placeholder="Filter by Name..." value={filterName} onChange={e => setFilterName(e.target.value)} className="p-2 border rounded-md w-full md:w-1/3" />
          
          {/* Category Filter */}
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="p-2 border rounded-md w-full md:w-1/3">
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
            ))}
          </select>
          
          {/* Status Filter */}
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="p-2 border rounded-md w-full md:w-1/3">
            <option value="all">All Statuses</option>
            <option value="fresh">Fresh</option>
            <option value="expiring_soon">Expiring Soon</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Display area for items */}
        <div className="space-y-4">
          {items.length > 0 ? (
            items.map(item => (
              <div key={item._id} className="p-4 rounded-md shadow flex justify-between items-center">
                <div>
                  <h2 className="font-bold">{item.name}</h2>
                  <p className="text-gray-600 text-sm">Category: {item.category}</p>
                  <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                  <p className="text-gray-600 text-sm">Expires: {new Date(item.expiryDate).toDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-md text-white text-xs font-bold ${getStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ').toUpperCase()}
                    </div>
                    {/* Delete button */}
                    <button onClick={() => handleDeleteItem(item._id)} className="p-2 text-white bg-red-500 rounded-md hover:bg-red-600 text-xs">Delete</button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500">No items found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
export default App;