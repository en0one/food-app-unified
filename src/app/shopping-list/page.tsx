'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';

export default function ShoppingListPage() {
  const [newItem, setNewItem] = useState('');
  const [category, setCategory] = useState('produce');
  
  const shoppingList = useQuery(api.shoppingList.getShoppingList);
  const addShoppingItem = useMutation(api.shoppingList.addShoppingItem);
  const togglePurchased = useMutation(api.shoppingList.togglePurchased);
  const removeShoppingItem = useMutation(api.shoppingList.removeShoppingItem);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    
    try {
      await addShoppingItem({
        userId: 'test-user-1', // Replace with actual user ID from Clerk
        name: newItem,
        category,
      });
      setNewItem('');
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const handleTogglePurchased = async (itemId: Id<'shoppingList'>) => {
    try {
      await togglePurchased({ itemId });
    } catch (error) {
      console.error('Failed to toggle item:', error);
    }
  };

  const handleRemoveItem = async (itemId: Id<'shoppingList'>) => {
    try {
      await removeShoppingItem({ itemId });
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  // Group items by category
  const itemsByCategory = shoppingList?.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof shoppingList>) || {};

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">🛒 Shopping List</h1>

      {/* Add Item Form */}
      <form onSubmit={handleAddItem} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add item..."
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="produce">🥬 Produce</option>
            <option value="dairy">🥛 Dairy</option>
            <option value="meat">🥩 Meat</option>
            <option value="bakery">🍞 Bakery</option>
            <option value="pantry">🥫 Pantry</option>
            <option value="beverages">🥤 Beverages</option>
            <option value="other">📦 Other</option>
          </select>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Add
          </button>
        </div>
      </form>

      {/* Shopping List by Category */}
      {Object.keys(itemsByCategory).length === 0 ? (
        <p className="text-gray-500 text-center py-8">Your shopping list is empty</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(itemsByCategory).map(([cat, items]) => (
            <div key={cat}>
              <h2 className="text-xl font-semibold mb-3 capitalize">{cat}</h2>
              <div className="space-y-2">
                {items?.map((item) => (
                  <div
                    key={item._id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      item.purchased ? 'bg-gray-100' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={item.purchased}
                        onChange={() => handleTogglePurchased(item._id)}
                        className="w-5 h-5 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className={item.purchased ? 'line-through text-gray-500' : ''}>
                        {item.name}
                        {item.amount && ` (${item.amount} ${item.unit})`}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item._id)}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
