import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// @deno-types="https://deno.land/std@0.203.0/http/server.d.ts"
// Minimal Deno typings so VS Code stops complaining
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};

import { serve } from "https://deno.land/std@0.203.0/http/server.ts";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { Resend } from "npm:resend@4.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.0";

// Resend client
const resend = new Resend(Deno.env.get("RESEND_API_KEY") as string);
const hookSecret = Deno.env.get("SUPABASE_AUTH_WEBHOOK_SECRET") as string;

// Supabase service client (to access DB tables)
const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
  },
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const payload = await req.text();
    const headers = Object.fromEntries(req.headers);

    // Verify webhook signature if secret is provided
    if (hookSecret) {
      const wh = new Webhook(hookSecret);
      wh.verify(payload, headers);
    }

    const { user, email_data } = JSON.parse(payload) as {
      user: {
        id: string; // 👈 make sure we get id as well
        email: string;
        user_metadata?: { full_name?: string };
      };
      email_data: {
        token: string;
        token_hash: string;
        redirect_to: string;
        email_action_type: string;
        site_url: string;
      };
    };

    console.log(
      "Processing email for user:",
      user.email,
      "action:",
      email_data.email_action_type,
    );

    // 🔹 1) Get contact number from hostels.contact
    const { data: hostelRow, error: hostelError } = await supabase
      .from("hostels")
      .select("contact")
      .eq("user_id", user.id) // adjust this filter if your hostels table uses a different key (e.g. .eq('id', HOSTEL_ID) or .eq('owner_id', user.id))
      .maybeSingle();

    if (hostelError) {
      console.error("Error fetching hostel contact:", hostelError);
    }

    const mobileNumber = hostelRow?.contact ?? "Not provided";

    console.log("Fetched contact from hostels table:", mobileNumber);

    // Generate confirmation URL
    const confirmationUrl =
      `${email_data.site_url}/auth/confirm?token_hash=${email_data.token_hash}` +
      `&type=${email_data.email_action_type}` +
      `&redirect_to=${email_data.redirect_to}`;

    // Create email content based on action type
    let subject: string;
    let htmlContent: string;

    switch (email_data.email_action_type) {
      case "signup":
        subject = "Welcome to Campus Nest - Confirm Your Email";
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb; text-align: center;">Welcome to Campus Nest!</h1>
            <p>Hi ${user.user_metadata?.full_name || "there"},</p>
            <p>Thank you for signing up! Please confirm your email address to complete your registration.</p>

            <p><strong>Mobile number (from DB):</strong> ${mobileNumber}</p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" 
                 style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Confirm Email Address
              </a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${confirmationUrl}</p>
            
            <p style="margin-top: 30px; font-size: 12px; color: #666;">
              If you didn't create an account, you can safely ignore this email.
            </p>
          </div>
        `;
        break;

      case "recovery":
        subject = "Reset Your Campus Nest Password";
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb; text-align: center;">Reset Your Password</h1>
            <p>Hi ${user.user_metadata?.full_name || "there"},</p>
            <p>We received a request to reset your password for your Campus Nest account.</p>

            <p><strong>Mobile number (from DB):</strong> ${mobileNumber}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" 
                 style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Reset Password
              </a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${confirmationUrl}</p>
            
            <p style="margin-top: 30px; font-size: 12px; color: #666;">
              If you didn't request a password reset, you can safely ignore this email.
            </p>
          </div>
        `;
        break;

      default:
        subject = "Campus Nest - Email Verification";
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb; text-align: center;">Email Verification</h1>
            <p>Hi ${user.user_metadata?.full_name || "there"},</p>
            <p>Please click the link below to verify your email address:</p>

            <p><strong>Mobile number (from DB):</strong> ${mobileNumber}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" 
                 style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Verify Email
              </a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${confirmationUrl}</p>
          </div>
        `;
    }

    // Send email via Resend
    const { error } = await resend.emails.send({
      from: "Campus Nest <noreply@resend.dev>",
      to: [user.email],
      subject,
      html: htmlContent,
    });

    if (error) {
      console.error("Error sending email:", error);
      throw error;
    }

    console.log("Email sent successfully to:", user.email);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-auth-email function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to send email",
        details: error.toString(),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      },
    );
  }
});
