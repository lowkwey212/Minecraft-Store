export interface Order {
  id: string
  rank: string
  username: string
  gamemode: string
  software: string
  months: string
  totalPrice: number
  status: "pending" | "verified" | "completed" | "rejected"
  createdAt: Date
  proofUrl?: string
}

// In a real application, this would be stored in a database
const orders: Order[] = []

export function createOrder(orderData: Omit<Order, "id" | "status" | "createdAt">): Order {
  const order: Order = {
    ...orderData,
    id: Math.random().toString(36).substr(2, 9),
    status: "pending",
    createdAt: new Date(),
  }

  orders.push(order)

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("minecraft-orders", JSON.stringify(orders))
    } catch (error) {
      console.warn("Failed to save to localStorage:", error)
    }
  }

  return order
}

export function getOrders(): Order[] {
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

export function getOrderById(id: string): Order | undefined {
  return orders.find((order) => order.id === id)
}

export function updateOrderStatus(id: string, status: Order["status"]): Order | null {
  const orderIndex = orders.findIndex((order) => order.id === id)
  if (orderIndex === -1) return null

  orders[orderIndex].status = status

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("minecraft-orders", JSON.stringify(orders))
    } catch (error) {
      console.warn("Failed to save to localStorage:", error)
    }
  }

  return orders[orderIndex]
}

export function loadOrdersFromStorage(): void {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("minecraft-orders")
      if (stored) {
        const parsedOrders = JSON.parse(stored)
        orders.splice(
          0,
          orders.length,
          ...parsedOrders.map((order: any) => ({
            ...order,
            createdAt: new Date(order.createdAt),
          })),
        )
      }
    } catch (error) {
      console.warn("Failed to load from localStorage:", error)
    }
  }
}
