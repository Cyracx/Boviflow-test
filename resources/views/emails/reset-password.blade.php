<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Password</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f9f9f9;
            padding: 20px;
        }
        
        .container {
            max-width: 500px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        
        .header {
            background-color: #1a1a1a;
            padding: 60px 30px;
            text-align: center;
            color: #ffffff;
            border-bottom: 2px solid #0066cc;
        }
        
        .header h1 {
            font-size: 32px;
            font-weight: 800;
            margin: 0;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }
        
        .header p {
            font-size: 12px;
            opacity: 0.65;
            margin-top: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }
        
        .content {
            padding: 60px 40px;
        }
        
        .greeting {
            font-size: 18px;
            color: #1a1a1a;
            margin-bottom: 25px;
            font-weight: 600;
            letter-spacing: -0.3px;
        }
        
        .message {
            font-size: 14px;
            color: #555;
            line-height: 1.8;
            margin-bottom: 45px;
        }
        
        .button-container {
            text-align: center;
            margin: 40px 0;
        }
        
        .button {
            display: inline-block;
            padding: 16px 55px;
            background-color: #1a1a1a;
            color: #ffffff;
            text-decoration: none;
            border-radius: 5px;
            font-weight: 700;
            font-size: 15px;
            letter-spacing: 0.3px;
            box-shadow: 0 4px 12px rgba(0, 102, 204, 0.25);
        }
        
        .divider {
            border: none;
            border-top: 1px solid #e0e0e0;
            margin: 35px 0;
        }
        
        .link-section {
            font-size: 12px;
            color: #666;
            text-align: center;
            background-color: #f5f5f5;
            padding: 20px;
            border-radius: 5px;
            margin: 25px 0;
            border: 1px solid #e0e0e0;
        }
        
        .link-section p {
            margin-bottom: 12px;
            color: #555;
            font-weight: 600;
        }
        
        .link-text {
            word-break: break-all;
            color: #0066cc;
            font-weight: 500;
            font-size: 11px;
            font-family: 'Courier New', monospace;
            background-color: #ffffff;
            padding: 10px;
            border-radius: 3px;
            display: inline-block;
            max-width: 100%;
        }
        
        .warning {
            background-color: #fef3cd;
            border-left: 4px solid #ffb300;
            padding: 16px 18px;
            margin: 35px 0;
            border-radius: 4px;
            font-size: 13px;
            color: #333;
            line-height: 1.6;
        }
        
        .warning strong {
            color: #1a1a1a;
            font-weight: 700;
        }
        
        .footer {
            background-color: #f5f5f5;
            padding: 40px;
            text-align: center;
            border-top: 1px solid #e0e0e0;
        }
        
        .footer p {
            font-size: 12px;
            color: #888;
            margin: 8px 0;
            letter-spacing: 0.2px;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>BOVIFLOW</h1>
            <p>Password Reset</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hi {{ $name }},
            </div>
            
            <div class="message">
                You recently requested to reset your password. Click the button below to create a new one. This link expires in 60 minutes.
            </div>
            
            <!-- Reset Button -->
            <div class="button-container">
                <a href="{{ $url }}" class="button">Reset Password</a>
            </div>
            
            <!-- Or Copy Link -->
            <div class="divider"></div>
            
            <div class="link-section">
                <p>Or copy this link:</p>
                <div class="link-text">
                    {{ $displayableUrl }}
                </div>
            </div>
            
            <!-- Warning -->
            <div class="warning">
                <strong>Didn't request this?</strong> If you didn't request a password reset, ignore this email. Your account remains secure.
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p>© {{ date('Y') }} Boviflow. All rights reserved.</p>
            <p style="margin-top: 12px; font-size: 11px;">
                Automated message · Do not reply
            </p>
        </div>
    </div>
</body>
</html>
