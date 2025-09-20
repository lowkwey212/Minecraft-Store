"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, XCircle, Clock, Eye, Copy } from "lucide-react"
import type { Order } from "@/lib/orders"
import { getOrders, updateOrderStatus, loadOrdersFromStorage } from "@/lib/orders"

export function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadOrdersFromStorage()
    setOrders(getOrders())
  }, [])

  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    const updatedOrder = updateOrderStatus(orderId, newStatus)
    if (updatedOrder) {
      setOrders(getOrders()) // Refresh the orders list
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updatedOrder)
      }
    }
  }

  const copyLuckPermsCommand = (order: Order) => {
    const command = `lp user ${order.username} parent add ${order.rank.toLowerCase()}\nlp user ${order.username} meta addtempprefix 100 "[${order.rank}] " ${order.months}mo`
    navigator.clipboard.writeText(command)
  }

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    const matchesSearch =
      order.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.rank.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        )
      case "verified":
        return (
          <Badge variant="secondary" className="bg-blue-500/20 text-blue-300">
            <Eye className="w-3 h-3 mr-1" />
            Verified
          </Badge>
        )
      case "completed":
        return (
          <Badge variant="secondary" className="bg-green-500/20 text-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="secondary" className="bg-red-500/20 text-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        )
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage rank purchases and orders</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
              <CardDescription>Manage and process rank purchases</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="search">Search Orders</Label>
                  <Input
                    id="search"
                    placeholder="Search by username, rank, or order ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="status-filter">Status Filter</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <Card
                key={order.id}
                className={`cursor-pointer transition-colors ${
                  selectedOrder?.id === order.id ? "border-primary" : "hover:border-primary/50"
                }`}
                onClick={() => setSelectedOrder(order)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-semibold">{order.username}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.rank} • ${order.totalPrice} • {order.months} month(s)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(order.status)}
                      <p className="text-xs text-muted-foreground">{order.createdAt.toLocaleDateString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredOrders.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No orders found matching your criteria.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Order Details */}
        <div>
          {selectedOrder ? (
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
                <CardDescription>Order ID: {selectedOrder.id}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Order Info */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    {getStatusBadge(selectedOrder.status)}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Player:</span>
                    <span className="font-medium">{selectedOrder.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Rank:</span>
                    <span className="font-medium">{selectedOrder.rank}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Duration:</span>
                    <span className="font-medium">{selectedOrder.months} month(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Version:</span>
                    <span className="font-medium">{selectedOrder.software === "java" ? "Java" : "Bedrock"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Gamemode:</span>
                    <span className="font-medium capitalize">{selectedOrder.gamemode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total:</span>
                    <span className="font-medium text-primary">${selectedOrder.totalPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Created:</span>
                    <span className="font-medium">{selectedOrder.createdAt.toLocaleString()}</span>
                  </div>
                </div>

                {/* LuckPerms Commands */}
                <div className="space-y-2">
                  <Label>LuckPerms Commands</Label>
                  <div className="p-3 bg-muted/20 rounded-lg text-sm font-mono">
                    <p>
                      lp user {selectedOrder.username} parent add {selectedOrder.rank.toLowerCase()}
                    </p>
                    <p>
                      lp user {selectedOrder.username} meta addtempprefix 100 "[{selectedOrder.rank}] "{" "}
                      {selectedOrder.months}mo
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyLuckPermsCommand(selectedOrder)}
                    className="w-full"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Commands
                  </Button>
                </div>

                {/* Payment Proof */}
                {selectedOrder.proofUrl && (
                  <div className="space-y-2">
                    <Label>Payment Proof</Label>
                    <div className="border rounded-lg p-2">
                      <img
                        src={selectedOrder.proofUrl || "/placeholder.svg"}
                        alt="Payment Proof"
                        className="w-full rounded"
                      />
                    </div>
                  </div>
                )}

                {/* Status Actions */}
                <div className="space-y-2">
                  <Label>Update Status</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedOrder.status === "pending" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateOrderStatus(selectedOrder.id, "verified")}
                          className="text-blue-400 border-blue-400 hover:bg-blue-400/10"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Verify
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateOrderStatus(selectedOrder.id, "rejected")}
                          className="text-red-400 border-red-400 hover:bg-red-400/10"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    {selectedOrder.status === "verified" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id, "completed")}
                        className="col-span-2 text-green-400 border-green-400 hover:bg-green-400/10"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Mark Complete
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">Select an order to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
