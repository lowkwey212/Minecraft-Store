import { type NextRequest, NextResponse } from "next/server"
import { createOrder } from "@/lib/orders"

interface OrderData {
  rank: string
  username: string
  gamemode: string
  software: string
  months: string
  totalPrice: number
  proofFile?: string
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Starting order submission")
    const formData = await request.formData()

    const orderData: OrderData = {
      rank: formData.get("rank") as string,
      username: formData.get("username") as string,
      gamemode: formData.get("gamemode") as string,
      software: formData.get("software") as string,
      months: formData.get("months") as string,
      totalPrice: Number(formData.get("totalPrice")),
    }

    console.log("[v0] Order data:", orderData)

    if (!orderData.rank || !orderData.username || !orderData.gamemode || !orderData.software || !orderData.months) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const proofFile = formData.get("proofFile") as File

    const order = createOrder({
      ...orderData,
      proofUrl: proofFile ? `/proof/${proofFile.name}` : undefined,
    })

    console.log("[v0] Order created:", order.id)

    const webhookUrl =
      process.env.DISCORD_WEBHOOK_URL ||
      "https://discordapp.com/api/webhooks/1381133278844817418/c_y00YM0Xts9X5-3CBmjkRBSz4ko3lsaF5W-iyNPc6l_Pta146bZqOWkyWP-Jnf3ipOy"

    if (!webhookUrl) {
      console.log("[v0] Discord webhook not configured, order saved locally")
      return NextResponse.json({
        success: true,
        message: "Order submitted successfully (webhook not configured)",
        orderId: order.id,
      })
    }

    const monthsNum = Number.parseInt(orderData.months)
    const daysTotal = monthsNum * 30
    const durationText = `${daysTotal} days (${orderData.months} month${monthsNum > 1 ? "s" : ""})`

    // Create Discord embed with order information
    const embed = {
      title: "🎮 ⚡ NEW RANK PURCHASE ORDER ⚡ 🎮",
      color: 0xbe123c, // Primary color from design
      thumbnail: {
        url: "https://cdn.discordapp.com/attachments/123456789/minecraft-rank-icon.png", // Optional: Add your server icon
      },
      fields: [
        {
          name: "👤 🎯 PLAYER INFORMATION 🎯 👤",
          value: `**🏷️ Username:** \`${orderData.username}\`\n**🖥️ Platform:** ${orderData.software === "java" ? "☕ Java Edition" : "🛏️ Bedrock Edition"}\n**🎮 Gamemode:** ${getGamemodeEmoji(orderData.gamemode)} ${orderData.gamemode.charAt(0).toUpperCase() + orderData.gamemode.slice(1)}`,
          inline: false,
        },
        {
          name: "💎 ⭐ RANK DETAILS ⭐ 💎",
          value: `**👑 Rank:** \`${orderData.rank}\`\n**⏰ Duration:** \`${durationText}\`\n**💰 Total Price:** \`$${orderData.totalPrice}\``,
          inline: false,
        },
        {
          name: "🆔 📋 ORDER INFORMATION 📋 🆔",
          value: `**🔢 Order ID:** \`${order.id}\`\n**📊 Status:** 🟡 Pending Review\n**⚙️ Admin Panel:** [View Order](/admin)`,
          inline: false,
        },
        {
          name: "⚡ 🛠️ LUCKPERMS COMMANDS 🛠️ ⚡",
          value: `\`\`\`bash\n# Set rank for ${durationText}\nlp user ${orderData.username} parent set ${orderData.rank.toLowerCase()}\nlp user ${orderData.username} parent addtemp ${orderData.rank.toLowerCase()} ${daysTotal}d\n\n# Alternative using months\nlp user ${orderData.username} parent addtemp ${orderData.rank.toLowerCase()} ${orderData.months}mo\n\`\`\``,
          inline: false,
        },
        {
          name: "🔧 📝 QUICK COPY COMMANDS 📝 🔧",
          value: `**For ${orderData.software === "java" ? "Java" : "Bedrock"} - ${orderData.gamemode.charAt(0).toUpperCase() + orderData.gamemode.slice(1)}:**\n\`lp user ${orderData.username} parent set ${orderData.rank.toLowerCase()}\`\n\`lp user ${orderData.username} parent addtemp ${orderData.rank.toLowerCase()} ${daysTotal}d\``,
          inline: false,
        },
        {
          name: "📋 ✅ NEXT STEPS ✅ 📋",
          value: `🔍 **1.** Verify payment proof\n⚙️ **2.** Execute LuckPerms commands\n📢 **3.** Notify player in Discord\n🎉 **4.** Welcome new ${orderData.rank} member!`,
          inline: false,
        },
      ],
      footer: {
        text: `🕒 Order submitted at ${new Date().toLocaleString()} | 🎮 Minecraft Rank Store`,
        icon_url: "https://cdn.discordapp.com/attachments/123456789/minecraft-icon.png", // Optional
      },
      timestamp: new Date().toISOString(),
    }

    const discordPayload = {
      content: `🚨 **🎮 NEW ${orderData.rank.toUpperCase()} RANK PURCHASE! 🎮** 🚨\n\n@here 🔔 **${orderData.username}** just purchased **${orderData.rank}** rank for **${durationText}**! 💎\n\n**💰 Amount:** $${orderData.totalPrice} | **🖥️ Platform:** ${orderData.software === "java" ? "☕ Java" : "🛏️ Bedrock"} | **🎮 Mode:** ${orderData.gamemode.charAt(0).toUpperCase() + orderData.gamemode.slice(1)}`,
      embeds: [embed],
    }

    try {
      const discordResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(discordPayload),
      })

      if (!discordResponse.ok) {
        console.error("[v0] Failed to send Discord webhook:", await discordResponse.text())
        // Don't fail the order if Discord fails
      } else {
        console.log("[v0] Discord webhook sent successfully")
      }

      // If there's a proof file, send it as a follow-up message
      if (proofFile && proofFile.size > 0) {
        const proofFormData = new FormData()
        proofFormData.append("file", proofFile)
        proofFormData.append(
          "payload_json",
          JSON.stringify({
            content: `💳 **🧾 PAYMENT PROOF 🧾** 💳\n\n**👤 Player:** \`${orderData.username}\`\n**👑 Rank:** \`${orderData.rank}\`\n**💰 Amount:** \`$${orderData.totalPrice}\`\n**🆔 Order ID:** \`${order.id}\`\n**🖥️ Platform:** ${orderData.software === "java" ? "☕ Java Edition" : "🛏️ Bedrock Edition"}\n**🎮 Gamemode:** ${getGamemodeEmoji(orderData.gamemode)} ${orderData.gamemode.charAt(0).toUpperCase() + orderData.gamemode.slice(1)}\n**⏰ Duration:** ${durationText}\n\n✅ **Ready for processing!**`,
          }),
        )

        await fetch(webhookUrl, {
          method: "POST",
          body: proofFormData,
        })
      }
    } catch (discordError) {
      console.error("[v0] Discord webhook error:", discordError)
      // Don't fail the order if Discord fails
    }

    return NextResponse.json({
      success: true,
      message: "Order submitted successfully",
      orderId: order.id,
    })
  } catch (error) {
    console.error("[v0] Error submitting order:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function getGamemodeEmoji(gamemode: string): string {
  const emojis: Record<string, string> = {
    survival: "⚔️",
    creative: "🎨",
    skyblock: "🏝️",
    factions: "🏰",
    prison: "🔒",
  }
  return emojis[gamemode] || "🎮"
}
