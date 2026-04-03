import React from 'react';
import { Card, Button } from './index';
import './VegetarianNutritionLab.css';

/**
 * VegetarianNutritionLab Component
 * Displays categorized nutrient blocks with locally available vegetarian foods from Hyderabad
 */
const VegetarianNutritionLab = ({ onBack }) => {
  // Curated local library of vegetarian foods from Hyderabad, India
  const nutritionData = [
    {
      category: 'Protein-Rich',
      icon: '💪',
      color: '#00FF87',
      foods: [
        { name: 'Paneer', serving: '100g', nutrients: 'High Protein, Calcium' },
        { name: 'Soya Chunks (Mealmaker)', serving: '50g', nutrients: 'High Protein, Fiber' },
        { name: 'Toor Dal', serving: '100g (cooked)', nutrients: 'High Protein, Fiber' },
        { name: 'Sprouted Moong', serving: '100g', nutrients: 'High Protein, Fiber' },
        { name: 'Kala Chana', serving: '100g (cooked)', nutrients: 'High Protein, Fiber' },
        { name: 'Rajma', serving: '100g (cooked)', nutrients: 'High Protein, Fiber' },
        { name: 'Roasted Chana (Putnala Pappu)', serving: '50g', nutrients: 'High Protein, Fiber' },
      ],
    },
    {
      category: 'Vitamin D & B12',
      icon: '☀️',
      color: '#FF6B35',
      foods: [
        { name: 'Button Mushrooms', serving: '100g', nutrients: 'Vitamin D, B Vitamins' },
        { name: 'Fortified Soy/Nut Milk', serving: '250ml', nutrients: 'Vitamin D, Calcium' },
        { name: 'Fortified Curd', serving: '100g', nutrients: 'Vitamin D, Calcium' },
        { name: 'Spinach', serving: '100g (cooked)', nutrients: 'Iron, Folate' },
        { name: 'Ragi (Finger Millet)', serving: '100g', nutrients: 'Calcium, Iron' },
      ],
    },
    {
      category: 'Carbs-Rich',
      icon: '🍚',
      color: '#00D4FF',
      foods: [
        { name: 'Sona Masuri Rice', serving: '100g (cooked)', nutrients: 'Energy, Fiber' },
        { name: 'Jowar Roti', serving: '1 medium', nutrients: 'Energy, Fiber' },
        { name: 'Poha', serving: '100g', nutrients: 'Energy, Fiber' },
        { name: 'Upma (Rava)', serving: '100g', nutrients: 'Energy, Fiber' },
        { name: 'Sweet Potato', serving: '100g', nutrients: 'Energy, Fiber, Vitamin A' },
        { name: 'Sabudana', serving: '100g (cooked)', nutrients: 'Energy' },
        { name: 'Whole Wheat Phulka', serving: '1 medium', nutrients: 'Energy, Fiber' },
      ],
    },
    {
      category: 'Omega-3/Fats',
      icon: '🥜',
      color: '#FF3366',
      foods: [
        { name: 'Flaxseeds (Avise Ginzalu)', serving: '2 tbsp', nutrients: 'Omega-3, Fiber' },
        { name: 'Walnuts', serving: '30g', nutrients: 'Omega-3, Healthy Fats' },
        { name: 'Chia Seeds', serving: '2 tbsp', nutrients: 'Omega-3, Fiber' },
        { name: 'Sesame (Nuvvulu)', serving: '2 tbsp', nutrients: 'Calcium, Healthy Fats' },
        { name: 'Ghee', serving: '1 tbsp', nutrients: 'Healthy Fats, Vitamins' },
        { name: 'Cashews', serving: '30g', nutrients: 'Healthy Fats, Magnesium' },
      ],
    },
    {
      category: 'Local Vegetables',
      icon: '🥬',
      color: '#00FF87',
      foods: [
        { name: 'Ridge Gourd (Beerakaya)', serving: '100g', nutrients: 'Vitamins, Hydration' },
        { name: 'Ivy Gourd (Dondakaya)', serving: '100g', nutrients: 'Vitamins, Fiber' },
        { name: 'Bottle Gourd (Sorakaya)', serving: '100g', nutrients: 'Hydration, Vitamins' },
        { name: 'Drumstick', serving: '100g', nutrients: 'Vitamins, Calcium' },
      ],
    },
    {
      category: 'Local Fruits',
      icon: '🥭',
      color: '#FF6B35',
      foods: [
        { name: 'Banganapalli Mango', serving: '1 medium', nutrients: 'Vitamin C, Natural Sugar' },
        { name: 'Sitaphal (Custard Apple)', serving: '1 medium', nutrients: 'Vitamin C, Fiber' },
        { name: 'Guava (Jama)', serving: '1 medium', nutrients: 'Vitamin C, Fiber' },
        { name: 'Papaya', serving: '100g', nutrients: 'Vitamin C, Digestion' },
        { name: 'Sapota', serving: '1 medium', nutrients: 'Natural Sugar, Energy' },
      ],
    },
  ];

  return (
    <div className="vegetarian-nutrition-lab">
      <div className="vegetarian-nutrition-lab__header">
        <Button
          variant="ghost"
          size="small"
          onClick={onBack}
          className="vegetarian-nutrition-lab__back-btn"
        >
          ← Back to Settings
        </Button>
        <h1 className="vegetarian-nutrition-lab__title">🥗 Vegetarian Nutrition Lab</h1>
        <p className="vegetarian-nutrition-lab__subtitle">
          Curated vegetarian foods available locally in Hyderabad, India
        </p>
      </div>

      <div className="vegetarian-nutrition-lab__grid">
        {nutritionData.map((category, index) => (
          <Card
            key={index}
            className="vegetarian-nutrition-lab__category-card"
            style={{ '--category-color': category.color }}
          >
            <div className="vegetarian-nutrition-lab__category-header">
              <span className="vegetarian-nutrition-lab__category-icon">{category.icon}</span>
              <h2 className="vegetarian-nutrition-lab__category-title">{category.category}</h2>
            </div>
            
            <div className="vegetarian-nutrition-lab__foods-list">
              {category.foods.map((food, foodIndex) => (
                <div key={foodIndex} className="vegetarian-nutrition-lab__food-item">
                  <div className="vegetarian-nutrition-lab__food-name">{food.name}</div>
                  <div className="vegetarian-nutrition-lab__food-serving">{food.serving}</div>
                  <div className="vegetarian-nutrition-lab__food-nutrients">{food.nutrients}</div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="vegetarian-nutrition-lab__tips">
        <Card className="vegetarian-nutrition-lab__tips-card">
          <h3 className="vegetarian-nutrition-lab__tips-title">💡 Nutrition Tips</h3>
          <ul className="vegetarian-nutrition-lab__tips-list">
            <li>Combine rice with dal for complete protein</li>
            <li>Soak flaxseeds overnight for better nutrient absorption</li>
            <li>Include Vitamin C rich foods with iron-rich foods for better absorption</li>
            <li>Consume fortified foods for Vitamin D and B12</li>
            <li>Rotate between different dals and legumes for varied nutrition</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default VegetarianNutritionLab;
