"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Crown, Star, Gem, Zap, Sparkles, Play as Galaxy, Upload, CheckCircle } from "lucide-react"

interface RankData {
  id: string
  name: string
  price: number
  icon: React.ReactNode
  color: string
  features: string[]
  popular?: boolean
}

const ranks: RankData[] = [
  {
    id: "vip",
    name: "VIP",
    price: 2,
    icon: <Crown className="w-6 h-6" />,
    color: "from-green-500 to-green-600",
    features: ["Access to VIP areas", "Custom prefix", "2x XP boost"],
  },
  {
    id: "mvp",
    name: "MVP",
    price: 4,
    icon: <Star className="w-6 h-6" />,
    color: "from-blue-500 to-blue-600",
    features: ["All VIP perks", "Exclusive commands", "3x XP boost", "Priority support"],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: 8,
    icon: <Gem className="w-6 h-6" />,
    color: "from-purple-500 to-purple-600",
    features: ["All MVP perks", "Custom cosmetics", "4x XP boost", "Monthly rewards"],
  },
  {
    id: "top",
    name: "Top",
    price: 10,
    icon: <Zap className="w-6 h-6" />,
    color: "from-yellow-500 to-orange-500",
    features: ["All Premium perks", "Exclusive items", "5x XP boost", "Private channels"],
  },
  {
    id: "star",
    name: "Star",
    price: 12,
    icon: <Sparkles className="w-6 h-6" />,
    color: "from-pink-500 to-rose-500",
    features: ["All Top perks", "Custom particles", "6x XP boost", "Beta access"],
  },
  {
    id: "galaxy",
    name: "Galaxy",
    price: 20,
    icon: <Galaxy className="w-6 h-6" />,
    color: "from-indigo-500 to-purple-600",
    features: ["All Star perks", "Ultimate privileges", "10x XP boost", "Direct admin contact"],
  },
]

export function RankStore() {
  const [selectedRank, setSelectedRank] = useState<string>("")
  const [username, setUsername] = useState("")
  const [gamemode, setGamemode] = useState("")
  const [software, setSoftware] = useState("")
  const [months, setMonths] = useState("")
  const [currentStep, setCurrentStep] = useState<"selection" | "payment" | "proof" | "complete">("selection")
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePurchase = (rankId: string) => {
    setSelectedRank(rankId)
    // Scroll to purchase form
    document.getElementById("purchase-form")?.scrollIntoView({ behavior: "smooth" })
  }

  const proceedToPayment = () => {
    setCurrentStep("payment")
  }

  const proceedToProof = () => {
    setCurrentStep("proof")
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setProofFile(file)
    }
  }

  const submitOrder = async () => {
    if (!proofFile || !selectedRankData) return

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("rank", selectedRankData.name)
      formData.append("username", username)
      formData.append("gamemode", gamemode)
      formData.append("software", software)
      formData.append("months", months)
      formData.append("totalPrice", (selectedRankData.price * Number.parseInt(months)).toString())
      formData.append("proofFile", proofFile)

      const response = await fetch("/api/submit-order", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to submit order")
      }

      setCurrentStep("complete")
    } catch (error) {
      console.error("Error submitting order:", error)
      alert("Failed to submit order. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedRankData = ranks.find((rank) => rank.id === selectedRank)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="relative mb-8">
          <img
            src="/minecraft-server-banner-with-blocks-and-landscape.jpg"
            alt="Minecraft Server Banner"
            className="w-full h-48 object-cover rounded-lg"
          />
          <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 text-balance">SopoorMC Rank Store</h1>
              <p className="text-xl text-white/90 text-pretty">
                Upgrade your experience with premium ranks and exclusive perks
              </p>
            </div>
          </div>
        </div>
      </div>

      {currentStep === "selection" && (
        <>
          {/* Ranks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {ranks.map((rank) => (
              <Card
                key={rank.id}
                className="relative overflow-hidden border-border hover:border-primary/50 transition-colors"
              >
                {rank.popular && (
                  <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">Most Popular</Badge>
                )}
                <CardHeader>
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${rank.color} flex items-center justify-center text-white mb-4`}
                  >
                    {rank.icon}
                  </div>
                  <CardTitle className="text-2xl">{rank.name}</CardTitle>
                  <CardDescription>
                    <span className="text-3xl font-bold text-primary">${rank.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {rank.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button onClick={() => handlePurchase(rank.id)} className="w-full bg-primary hover:bg-primary/90">
                    Select {rank.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Purchase Form */}
          <Card id="purchase-form" className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Complete Your Purchase</CardTitle>
              <CardDescription>
                {selectedRankData ? (
                  <>
                    Selected: <span className="text-primary font-semibold">{selectedRankData.name} Rank</span>
                  </>
                ) : (
                  "Please select a rank above to continue"
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedRankData && (
                <div className="p-4 bg-card border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`w-8 h-8 rounded bg-gradient-to-r ${selectedRankData.color} flex items-center justify-center text-white`}
                    >
                      {selectedRankData.icon}
                    </div>
                    <span className="font-semibold">{selectedRankData.name} Rank</span>
                    <Badge variant="secondary">${selectedRankData.price}/month</Badge>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Minecraft Username</Label>
                  <Input
                    id="username"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="months">Duration (Months)</Label>
                  <Select value={months} onValueChange={setMonths}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Month</SelectItem>
                      <SelectItem value="3">3 Months</SelectItem>
                      <SelectItem value="6">6 Months</SelectItem>
                      <SelectItem value="12">12 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="software">Minecraft Version</Label>
                  <Select value={software} onValueChange={setSoftware}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select version" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="java">Java Edition</SelectItem>
                      <SelectItem value="bedrock">Bedrock Edition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gamemode">Gamemode</Label>
                  <Select value={gamemode} onValueChange={setGamemode}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gamemode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="survival">Survival</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                      <SelectItem value="skyblock">Skyblock</SelectItem>
                      <SelectItem value="factions">Factions</SelectItem>
                      <SelectItem value="prison">Prison</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedRankData && username && months && software && gamemode && (
                <div className="p-4 bg-muted/20 rounded-lg">
                  <h3 className="font-semibold mb-2">Order Summary</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Rank:</span>
                      <span>{selectedRankData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Username:</span>
                      <span>{username}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span>{months} month(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Version:</span>
                      <span>{software === "java" ? "Java Edition" : "Bedrock Edition"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gamemode:</span>
                      <span className="capitalize">{gamemode}</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total:</span>
                        <span className="text-primary">${selectedRankData.price * Number.parseInt(months)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={proceedToPayment}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
                disabled={!selectedRankData || !username || !months || !software || !gamemode}
              >
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {currentStep === "payment" && selectedRankData && (
        <div className="max-w-2xl mx-auto">
          <Button onClick={() => setCurrentStep("selection")} variant="outline" className="mb-6">
            ← Back to Selection
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Payment</CardTitle>
              <CardDescription>Complete your payment using KHQR</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order Summary */}
              <div className="p-4 bg-muted/20 rounded-lg">
                <h3 className="font-semibold mb-3">Order Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Rank:</span>
                    <span className="font-medium">{selectedRankData.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Username:</span>
                    <span className="font-medium">{username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span className="font-medium">{months} month(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Version:</span>
                    <span className="font-medium">{software === "java" ? "Java Edition" : "Bedrock Edition"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gamemode:</span>
                    <span className="font-medium capitalize">{gamemode}</span>
                  </div>
                  <div className="border-t pt-2 mt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount:</span>
                      <span className="text-primary">${selectedRankData.price * Number.parseInt(months)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHQR Payment */}
              <div className="text-center space-y-4">
                <h3 className="text-lg font-semibold">Scan KHQR Code to Pay</h3>
                <div className="flex justify-center">
                  <div className="p-4 bg-white rounded-lg">
                    <img src="/khqr-payment-qr-code.jpg" alt="KHQR Payment Code" className="w-48 h-48" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Scan this QR code with your banking app to complete the payment
                </p>
                <div className="p-3 bg-accent/10 rounded-lg">
                  <p className="text-sm font-medium">
                    Amount: <span className="text-primary">${selectedRankData.price * Number.parseInt(months)}</span>
                  </p>
                </div>
              </div>

              {/* Payment Instructions */}
              <div className="space-y-3">
                <h4 className="font-semibold">Payment Instructions:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Open your banking app</li>
                  <li>Scan the KHQR code above</li>
                  <li>Confirm the payment amount</li>
                  <li>Complete the transaction</li>
                  <li>Take a screenshot of the payment confirmation</li>
                  <li>Upload the proof on the next page</li>
                </ol>
              </div>

              <Button onClick={proceedToProof} className="w-full bg-primary hover:bg-primary/90" size="lg">
                I've Made the Payment - Continue
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Proof Upload Step */}
      {currentStep === "proof" && selectedRankData && (
        <div className="max-w-2xl mx-auto">
          <Button onClick={() => setCurrentStep("payment")} variant="outline" className="mb-6">
            ← Back to Payment
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Upload Payment Proof</CardTitle>
              <CardDescription>Please upload a screenshot of your payment confirmation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order Summary */}
              <div className="p-4 bg-muted/20 rounded-lg">
                <h3 className="font-semibold mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Rank:</span>
                    <span className="font-medium">{selectedRankData.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Username:</span>
                    <span className="font-medium">{username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Paid:</span>
                    <span className="font-medium text-primary">
                      ${selectedRankData.price * Number.parseInt(months)}
                    </span>
                  </div>
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-4">
                <Label htmlFor="proof-upload">Payment Proof Screenshot</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                  <input
                    id="proof-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="proof-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-4">
                      <Upload className="w-12 h-12 text-muted-foreground" />
                      <div>
                        <p className="text-lg font-medium">Click to upload payment proof</p>
                        <p className="text-sm text-muted-foreground">PNG, JPG up to 10MB</p>
                      </div>
                    </div>
                  </label>
                </div>

                {proofFile && (
                  <div className="p-4 bg-accent/10 rounded-lg flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-medium">File uploaded successfully</p>
                      <p className="text-sm text-muted-foreground">{proofFile.name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="space-y-3">
                <h4 className="font-semibold">What to include in your screenshot:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Transaction confirmation message</li>
                  <li>Payment amount matching your order</li>
                  <li>Transaction date and time</li>
                  <li>Reference number (if available)</li>
                </ul>
              </div>

              <Button
                onClick={submitOrder}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
                disabled={!proofFile || isSubmitting}
              >
                {isSubmitting ? "Processing Order..." : "Submit Order"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Completion Step */}
      {currentStep === "complete" && selectedRankData && (
        <div className="max-w-2xl mx-auto text-center">
          <Card>
            <CardContent className="pt-8 pb-8">
              <div className="space-y-6">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-2">Order Submitted Successfully!</h2>
                  <p className="text-muted-foreground">
                    Your order has been sent to our Discord server for processing.
                  </p>
                </div>

                <div className="p-4 bg-muted/20 rounded-lg text-left">
                  <h3 className="font-semibold mb-3">Order Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Rank:</span>
                      <span className="font-medium">{selectedRankData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Username:</span>
                      <span className="font-medium">{username}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-medium">{months} month(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Version:</span>
                      <span className="font-medium">{software === "java" ? "Java Edition" : "Bedrock Edition"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gamemode:</span>
                      <span className="font-medium capitalize">{gamemode}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">What happens next?</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground text-left">
                    <li>Our staff will verify your payment proof</li>
                    <li>Your rank will be activated within 24 hours</li>
                    <li>You'll receive a confirmation in Discord</li>
                    <li>Join the server and enjoy your new perks!</li>
                  </ul>
                </div>

                <Button
                  onClick={() => {
                    setCurrentStep("selection")
                    setSelectedRank("")
                    setUsername("")
                    setGamemode("")
                    setSoftware("")
                    setMonths("")
                    setProofFile(null)
                  }}
                  className="w-full bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  Make Another Purchase
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
