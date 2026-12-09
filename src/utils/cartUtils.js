export const getCartCount = (items) =>
  items.reduce((total, item) => total + item.quantity, 0);

export const getCartSubtotal = (items, products) =>
  items.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

export const getDeliveryFee = (subtotal) => (subtotal === 0 || subtotal >= 299 ? 0 : 25);

export const getCartTotal = (items, products) => {
  const subtotal = getCartSubtotal(items, products);
  return subtotal + getDeliveryFee(subtotal);
};
