---
name: spoke-web-application
description: This is a new rule
---

# Overview

This project is a Spoke Application relying on Central Auth SSO.

RULES
-----
• This app must NEVER talk to Microsoft Entra ID directly
• This app must NEVER receive access tokens
• Authentication is redirect-based ONLY
• All auth state is server-side
• Frontend must not store identity data

AUTH FLOW
---------
• Login redirects to Central Auth /login
• Logout redirects to Central Auth /logout
• Authentication is validated via Central Auth /api/me

SECURITY
--------
• No localStorage
• No sessionStorage
• No JWT parsing
• No token validation in this app

TECH
----
• Node.js 18+
• Express.js
• Minimal UI