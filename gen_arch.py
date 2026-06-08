"""
System Architecture Diagram - Food-Chain
Clean 3-tier layered architecture
"""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import matplotlib.patheffects as pe

fig, ax = plt.subplots(figsize=(16, 12))
ax.set_xlim(0, 16)
ax.set_ylim(0, 12)
ax.axis('off')
fig.patch.set_facecolor('#FAFAFA')

# ── Title ────────────────────────────────────────────────────────────────────
ax.text(8, 11.55, 'System Architecture', ha='center', va='center',
        fontsize=18, fontweight='bold', color='#1E293B',
        fontfamily='DejaVu Sans')
ax.text(8, 11.15, 'Food-Chain: Blockchain-Based Food Donation Platform',
        ha='center', va='center', fontsize=11, color='#64748B')

# ── Helper functions ─────────────────────────────────────────────────────────
def layer_bg(ax, y_center, height, color, label, zorder=1):
    r = FancyBboxPatch((0.4, y_center - height/2), 15.2, height,
                       boxstyle="round,pad=0.0,rounding_size=0.2",
                       linewidth=1.5, edgecolor='#CBD5E1',
                       facecolor=color, zorder=zorder)
    ax.add_patch(r)
    ax.text(0.75, y_center + height/2 - 0.18, label,
            ha='left', va='top', fontsize=8.5, fontweight='bold',
            color='#475569', zorder=zorder+1)

def comp_box(ax, x, y, w, h, fc, ec, text, fs=8, bold=False, zorder=4):
    r = FancyBboxPatch((x - w/2, y - h/2), w, h,
                       boxstyle="round,pad=0.0,rounding_size=0.1",
                       linewidth=1.4, edgecolor=ec, facecolor=fc, zorder=zorder)
    ax.add_patch(r)
    fw = 'bold' if bold else 'normal'
    ax.text(x, y, text, ha='center', va='center', fontsize=fs,
            fontweight=fw, color='#1E293B', multialignment='center',
            zorder=zorder+1)

def draw_arrow(ax, x1, y1, x2, y2, label='', color='#475569',
               lw=1.5, fs=7.5, style='->', bidirectional=False):
    style_str = '<->' if bidirectional else '->'
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle=style_str, color=color,
                                lw=lw, mutation_scale=14),
                zorder=6)
    if label:
        mx, my = (x1+x2)/2, (y1+y2)/2
        ax.text(mx, my, label, ha='center', va='center', fontsize=fs,
                color='#334155',
                bbox=dict(boxstyle='round,pad=0.2', fc='white',
                          ec='#CBD5E1', lw=0.8, alpha=0.95),
                zorder=7)

# ════════════════════════════════════════════════════════════════════════════
# LAYER 1 — PRESENTATION (top)
# ════════════════════════════════════════════════════════════════════════════
layer_bg(ax, 9.3, 2.0, '#EFF6FF', 'LAYER 1 — PRESENTATION  (React 19 + Vite 8  |  localhost:5173)')

pages = [
    ('Landing\nPage',    '#BFDBFE', '#3B82F6'),
    ('Auth\nPage',       '#BFDBFE', '#3B82F6'),
    ('Marketplace',      '#BFDBFE', '#3B82F6'),
    ('Donor\nDashboard', '#BFDBFE', '#3B82F6'),
    ('NGO\nDashboard',   '#BFDBFE', '#3B82F6'),
    ('Admin\nDashboard', '#BFDBFE', '#3B82F6'),
]
for i, (name, fc, ec) in enumerate(pages):
    comp_box(ax, 1.6 + i*2.2, 9.3, 1.9, 0.85, fc, ec, name, fs=8.5)

# MetaMask (external, right side)
comp_box(ax, 14.8, 9.3, 1.6, 0.85, '#F3E8FF', '#9333EA',
         'MetaMask\nWallet', fs=8.5, bold=True)

# ════════════════════════════════════════════════════════════════════════════
# LAYER 2 — APPLICATION (middle)
# ════════════════════════════════════════════════════════════════════════════
layer_bg(ax, 6.3, 2.0, '#F0FDF4', 'LAYER 2 — APPLICATION  (Node.js + Express  |  localhost:5000)')

api_boxes = [
    ('/api/auth\nRegister, Login',  '#BBF7D0', '#16A34A'),
    ('/api/food\nCRUD, Verify',     '#BBF7D0', '#16A34A'),
    ('/api/notifications\nRead, Mark', '#BBF7D0', '#16A34A'),
    ('JWT\nMiddleware',             '#D1FAE5', '#059669'),
    ('Multer\nFile Upload',         '#D1FAE5', '#059669'),
    ('Nodemailer\nEmail Service',   '#D1FAE5', '#059669'),
]
for i, (name, fc, ec) in enumerate(api_boxes):
    comp_box(ax, 1.6 + i*2.2, 6.3, 1.9, 0.85, fc, ec, name, fs=8)

# ════════════════════════════════════════════════════════════════════════════
# LAYER 3 — DATA (bottom)
# ════════════════════════════════════════════════════════════════════════════
layer_bg(ax, 2.9, 3.2, '#FFFBEB', 'LAYER 3 — DATA')

# MongoDB
comp_box(ax, 2.2, 3.5, 3.0, 1.0, '#FDE68A', '#D97706',
         'MongoDB\nlocalhost:27017\nOff-chain Storage', fs=8.5, bold=False)

# Hardhat Node
comp_box(ax, 6.0, 3.5, 3.0, 1.0, '#FCD34D', '#B45309',
         'Hardhat Node\nlocalhost:8545\nLocal Blockchain', fs=8.5)

# FoodDonation Contract
comp_box(ax, 9.8, 3.5, 3.0, 1.0, '#FCA5A5', '#DC2626',
         'FoodDonation.sol\naddFood()\nrequestFood()\nconfirmPickup()', fs=7.8)

# ImpactToken Contract
comp_box(ax, 13.6, 3.5, 2.8, 1.0, '#FCA5A5', '#DC2626',
         'ImpactToken.sol\nERC-20 (IMP)\nmintReward()', fs=7.8)

# MongoDB collections
for i, (name, fc) in enumerate([
    ('users', '#FEF3C7'), ('foods', '#FEF3C7'), ('notifications', '#FEF3C7')
]):
    comp_box(ax, 1.1 + i*1.5, 1.8, 1.3, 0.55, fc, '#D97706', name, fs=7.5)

# ════════════════════════════════════════════════════════════════════════════
# ARROWS BETWEEN LAYERS
# ════════════════════════════════════════════════════════════════════════════

# Layer 1 ↔ Layer 2 (Axios proxy)
draw_arrow(ax, 4.5, 8.35, 4.5, 7.25, 'Axios HTTP\n/api proxy',
           bidirectional=True, color='#3B82F6', lw=1.8)

# Layer 2 ↔ MongoDB
draw_arrow(ax, 3.5, 5.35, 2.8, 4.0, 'Mongoose\nODM',
           bidirectional=True, color='#16A34A', lw=1.8)

# Layer 2 ↔ Hardhat
draw_arrow(ax, 6.5, 5.35, 6.0, 4.0, 'ethers.js\nRPC',
           bidirectional=True, color='#16A34A', lw=1.8)

# Hardhat ↔ FoodDonation
draw_arrow(ax, 7.5, 3.5, 8.3, 3.5, 'deploy &\ncall', color='#B45309', lw=1.5)

# FoodDonation → ImpactToken
draw_arrow(ax, 11.3, 3.5, 12.2, 3.5, 'mintReward()', color='#DC2626', lw=1.5)

# MetaMask ↔ Frontend
draw_arrow(ax, 14.8, 8.85, 14.8, 7.25, 'eth_request\nAccounts',
           bidirectional=True, color='#9333EA', lw=1.8)

# MetaMask → Hardhat (sign tx)
ax.annotate('', xy=(13.6, 4.0), xytext=(14.8, 8.85),
            arrowprops=dict(arrowstyle='->', color='#9333EA',
                            lw=1.5, mutation_scale=12,
                            connectionstyle='arc3,rad=0.3'),
            zorder=6)
ax.text(15.3, 6.5, 'Sign\nTx', ha='center', va='center', fontsize=7.5,
        color='#9333EA',
        bbox=dict(boxstyle='round,pad=0.2', fc='white', ec='#C4B5FD', lw=0.8))

# MongoDB → collections
for i in range(3):
    draw_arrow(ax, 1.1 + i*1.5, 3.0, 1.1 + i*1.5, 2.08, color='#D97706', lw=1.2)

# ════════════════════════════════════════════════════════════════════════════
# LEGEND
# ════════════════════════════════════════════════════════════════════════════
legend_items = [
    mpatches.Patch(facecolor='#BFDBFE', edgecolor='#3B82F6', label='Frontend Pages'),
    mpatches.Patch(facecolor='#BBF7D0', edgecolor='#16A34A', label='Backend API Routes'),
    mpatches.Patch(facecolor='#FDE68A', edgecolor='#D97706', label='MongoDB (Off-chain)'),
    mpatches.Patch(facecolor='#FCD34D', edgecolor='#B45309', label='Blockchain Node'),
    mpatches.Patch(facecolor='#FCA5A5', edgecolor='#DC2626', label='Smart Contracts'),
    mpatches.Patch(facecolor='#F3E8FF', edgecolor='#9333EA', label='MetaMask Wallet'),
]
ax.legend(handles=legend_items, loc='lower center', fontsize=8.5,
          framealpha=0.95, ncol=6, bbox_to_anchor=(0.5, -0.01),
          edgecolor='#CBD5E1')

plt.tight_layout(pad=0.3)
plt.savefig(r'c:\Users\subha\OneDrive\Desktop\BLOCK\diagram1_architecture.png',
            dpi=220, bbox_inches='tight', facecolor='#FAFAFA')
plt.close()
print("DONE: diagram1_architecture.png")
