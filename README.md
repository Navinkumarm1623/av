# 🚀 Deploy HTML App on AWS EC2 with Apache

A step-by-step guide to host a simple HTML page on AWS EC2 using Apache web server — accessible directly via public IP.

---

## 🗂️ Project Structure

```
my-html-app/
├── index.html        ← Your HTML landing page
├── style.css         ← Styles
├── script.js         ← JavaScript (optional)
└── README.md         ← This deployment guide
```

---

## 🏗️ Architecture

```
  ┌─────────────────────────────────────────────┐
  │                 AWS Cloud                   │
  │                                             │
  │   ┌──────────────────────────────────────┐  │
  │   │         Security Group               │  │
  │   │  ✔  Port 22  — SSH (your IP only)   │  │
  │   │  ✔  Port 80  — HTTP (0.0.0.0/0)    │  │
  │   │                                      │  │
  │   │   ┌──────────────────────────────┐   │  │
  │   │   │   EC2 Instance (t2.micro)    │   │  │
  │   │   │   Apache → /var/www/html/    │   │  │
  │   │   │        index.html            │   │  │
  │   │   └──────────────────────────────┘   │  │
  │   │        Public IP: x.x.x.x            │  │
  │   └──────────────────────────────────────┘  │
  └─────────────────────────────────────────────┘

  Browser ──── http://x.x.x.x ────► Apache ──► index.html
```

---

## ✅ Prerequisites

- Active AWS account (free tier works)
- `.pem` key pair (downloaded during EC2 launch)
- Terminal / Command Prompt (Mac, Linux, or Windows WSL)
- Your HTML files ready

---

## Step 1 — Launch EC2 Instance

1. Log in to [console.aws.amazon.com](https://console.aws.amazon.com)
2. Search **EC2** → click **Launch Instance**
3. Configure as follows:

| Setting | Value |
|---|---|
| Name | `my-html-app-server` |
| AMI | Amazon Linux 2023 or Ubuntu 22.04 LTS |
| Instance Type | `t2.micro` (Free Tier eligible) |
| Key Pair | Create new → download `.pem` → keep it safe! |
| Network | Default VPC |

> ⚠️ **Important:** Save the `.pem` file securely. You cannot download it again.

---

## Step 2 — Configure Security Group

Add these two inbound rules:

| Type | Protocol | Port | Source | Purpose |
|---|---|---|---|---|
| SSH  | TCP | 22 | My IP (`x.x.x.x/32`) | Remote terminal access |
| HTTP | TCP | 80 | `0.0.0.0/0` | Public web access |

**How to set it:**
1. During launch → scroll to **Network Settings** → click **Edit**
2. Click **Add Security Group Rule**
3. Add SSH rule: Type = SSH, Source = **My IP**
4. Add HTTP rule: Type = HTTP, Source = **Anywhere**
5. Click **Launch Instance**

> 🔒 **Security Tip:** Never set SSH source to `0.0.0.0/0`. Always restrict to your own IP.

---

## Step 3 — Connect to EC2 via SSH

### Mac / Linux

```bash
# Fix .pem file permissions (required)
chmod 400 ~/Downloads/my-key.pem

# SSH into your instance
ssh -i ~/Downloads/my-key.pem ec2-user@YOUR_PUBLIC_IP

# Ubuntu AMI — use ubuntu instead of ec2-user
ssh -i ~/Downloads/my-key.pem ubuntu@YOUR_PUBLIC_IP
```

### Windows

1. Download [PuTTY](https://www.putty.org)
2. Convert `.pem` → `.ppk` using **PuTTYgen**
3. In PuTTY: Host = `YOUR_PUBLIC_IP`, Auth = your `.ppk` file
4. Login as: `ec2-user` (or `ubuntu`)

> 💡 Find your Public IP in: **EC2 Console → Instances → select instance → Public IPv4 address**

---

## Step 4 — Install Apache Web Server

### Amazon Linux 2023

```bash
# Update packages
sudo yum update -y

# Install Apache
sudo yum install httpd -y

# Start Apache
sudo systemctl start httpd

# Enable on reboot
sudo systemctl enable httpd

# Verify status
sudo systemctl status httpd
```

### Ubuntu 22.04

```bash
# Update packages
sudo apt update -y

# Install Apache
sudo apt install apache2 -y

# Start & enable
sudo systemctl start apache2
sudo systemctl enable apache2

# Verify status
sudo systemctl status apache2
```

> ✅ **Verify:** Open `http://YOUR_PUBLIC_IP` — you should see the Apache default test page.

---

## Step 5 — Upload Your HTML File

Apache serves files from `/var/www/html/`. Replace the default page with your own.

### Option A — SCP from your local machine

```bash
# Upload file from your LOCAL terminal
scp -i ~/Downloads/my-key.pem index.html ec2-user@YOUR_PUBLIC_IP:/home/ec2-user/

# On EC2 — move it to Apache web root
sudo mv /home/ec2-user/index.html /var/www/html/index.html
```

### Option B — Create file directly on server

```bash
# Remove default Apache page
sudo rm /var/www/html/index.html

# Create your file
sudo nano /var/www/html/index.html

# Paste your HTML, then save:
# Ctrl+O → Enter → Ctrl+X
```

### Option C — Upload entire project folder

```bash
# From LOCAL machine — upload full folder
scp -r -i ~/Downloads/my-key.pem ./my-html-app/ ec2-user@YOUR_PUBLIC_IP:/home/ec2-user/

# On EC2 — copy to web root
sudo cp -r /home/ec2-user/my-html-app/* /var/www/html/
```

---

## Step 6 — Set File Permissions

```bash
# Amazon Linux
sudo chown -R apache:apache /var/www/html/

# Ubuntu
sudo chown -R www-data:www-data /var/www/html/

# Both — set correct permissions
sudo chmod -R 755 /var/www/html/
```

---

## Step 7 — Access Your App

Open your browser and visit:

```
http://YOUR_PUBLIC_IP
```

Replace `YOUR_PUBLIC_IP` with the **Public IPv4** shown in your EC2 console. Your HTML page is now live! 🎉

> 💡 **Note:** EC2 public IPs change when you stop/start the instance. Allocate an **Elastic IP** in the EC2 console for a permanent address.

---

## 🔧 Troubleshooting

| Problem | Fix |
|---|---|
| Browser timeout / no response | Check Security Group has port 80 open to `0.0.0.0/0` |
| `Permission denied` on SSH | Run `chmod 400 your-key.pem` first |
| Apache default page shows instead of yours | Make sure file is named `index.html` in `/var/www/html/` |
| SSH connection refused | EC2 may still be initializing — wait 1–2 min and retry |
| `403 Forbidden` in browser | Run `sudo chmod -R 755 /var/www/html/` |
| IP changed after restart | Allocate and attach an **Elastic IP** in EC2 console |

---

## ⚡ Quick Reference — All Commands

```bash
# 1. SSH into EC2
chmod 400 my-key.pem
ssh -i my-key.pem ec2-user@YOUR_PUBLIC_IP

# 2. Install & start Apache (Amazon Linux)
sudo yum install httpd -y
sudo systemctl start httpd && sudo systemctl enable httpd

# 3. Upload HTML via SCP (run from your LOCAL machine)
scp -i my-key.pem index.html ec2-user@YOUR_PUBLIC_IP:/home/ec2-user/

# 4. Move file to web root (on EC2)
sudo mv /home/ec2-user/index.html /var/www/html/index.html

# 5. Fix permissions
sudo chown -R apache:apache /var/www/html/
sudo chmod -R 755 /var/www/html/

# 6. Open in browser
http://YOUR_PUBLIC_IP
```

---

## 📄 License

MIT — free to use and modify.
