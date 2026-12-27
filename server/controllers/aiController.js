
import { generateTicketDetails } from
    "../services/aiService.js";

import { calculatePriority } from
    "../utils/calculatePriority.js";

export const generateTicket = async (req, res) => {

    try {

        const { issue } = req.body;

        // Validate employee input

        if (
            typeof issue !== "string" ||
            issue.trim().length < 10
        ) {

            return res.status(400).json({
                success: false,
                message: "Please describe your issue in more detail."
            });

        }

        if (issue.length > 3000) {

            return res.status(400).json({
                success: false,
                message: "Issue description is too long."
            });

        }

        if (!process.env.GROQ_API_KEY) {

            return res.status(503).json({
                success: false,
                message: "AI service is not configured."
            });

        }

        // Generate ticket using Groq

        const ticketDetails =
            await generateTicketDetails(issue.trim());

        // Calculate estimated priority

        const priority = calculatePriority(
            ticketDetails.impact,
            ticketDetails.urgency
        );

        return res.status(200).json({

            success: true,

            message: "Ticket details generated successfully.",

            data: {
                ...ticketDetails,
                priority
            }

        });

    } catch (error) {

        console.error(
            "AI generation error:",
            error.status || error.name
        );

        if (error.status === 429) {

            return res.status(429).json({
                success: false,
                message: "AI usage limit reached. Please try again later or enter the details manually."
            });

        }

        return res.status(503).json({

            success: false,

            message: "AI generation failed. Please try again or enter the details manually."

        });

    }

};
