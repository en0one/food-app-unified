'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function MealPlanPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const mealPlans = useQuery(api.mealPlans.getWeeklyPlan, { 
    userId: 'test-user-1', // Replace with actual user ID from Clerk
    startDate: selectedDate.getTime() 
  });
  const createMealPlan = useMutation(api.mealPlans.createMealPlan);
  const deleteMealPlan = useMutation(api.mealPlans.deleteMealPlan);

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const startOfWeek = getStartOfWeek(selectedDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    return d;
  });

  const handleAddMeal = async (date: Date, mealType: string) => {
    const recipeId = prompt('Enter recipe ID:');
    if (!recipeId) return;

    try {
      await createMealPlan({
        userId: 'test-user-1',
        recipeId: recipeId as Id<'globalRecipes'>,
        date: date.getTime(),
        mealType,
      });
    } catch (error) {
      console.error('Failed to add meal plan:', error);
    }
  };

  const handleDeleteMeal = async (mealPlanId: Id<'mealPlans'>) => {
    if (!confirm('Delete this meal plan?')) return;

    try {
      await deleteMealPlan({ mealPlanId });
    } catch (error) {
      console.error('Failed to delete meal plan:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">📅 Meal Planning</h1>

      {/* Week Navigation */}
      <div className="mb-6 flex justify-between items-center">
        <button
          onClick={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() - 7);
            setSelectedDate(newDate);
          }}
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
        >
          ← Previous Week
        </button>
        <h2 className="text-xl font-semibold">
          {startOfWeek.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </h2>
        <button
          onClick={() => setSelectedDate(new Date())}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          This Week
        </button>
      </div>

      {/* Weekly Grid */}
      <div className="grid grid-cols-7 gap-2 mb-8">
        {DAYS_OF_WEEK.map((day, index) => (
          <div key={day} className="text-center font-semibold p-2 bg-gray-100 rounded">
            {day}
            <div className="text-sm text-gray-500">
              {weekDates[index].toLocaleDateString('en-US', { day: 'numeric' })}
            </div>
          </div>
        ))}
      </div>

      {/* Meal Types Grid */}
      <div className="space-y-4">
        {MEAL_TYPES.map((mealType) => (
          <div key={mealType}>
            <h3 className="text-lg font-semibold capitalize mb-2">{mealType}</h3>
            <div className="grid grid-cols-7 gap-2">
              {weekDates.map((date) => {
                const plans = mealPlans?.[date.getTime()]?.filter(
                  (plan) => plan.mealType === mealType
                );

                return (
                  <div
                    key={date.toISOString()}
                    className="min-h-[80px] p-2 border rounded-lg hover:bg-gray-50 transition"
                  >
                    {plans && plans.length > 0 ? (
                      <div className="space-y-1">
                        {plans.map((plan) => (
                          <div
                            key={plan._id}
                            className="text-sm bg-blue-100 p-1 rounded flex justify-between items-center"
                          >
                            <span className="truncate">{plan.recipeTitle}</span>
                            <button
                              onClick={() => handleDeleteMeal(plan._id)}
                              className="text-red-500 hover:text-red-700 ml-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddMeal(date, mealType)}
                        className="w-full h-full text-gray-400 hover:text-blue-500 transition text-sm"
                      >
                        + Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
