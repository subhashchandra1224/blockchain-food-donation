"""
System Workflow Diagram - Food-Chain
Clean swim-lane diagram with 4 actors
"""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch

fig, ax = plt.subplots(figsize=(18, 24))
ax.set_xlim(0, 18)
ax.set_ylim(0, 24)
ax.axis('off')
fig.patch.set_facecolor('#FAFAFA')

# ── Title ────────────────────────────────────────────────────────────────────
ax.text(9, 23.55, 'System Workflow', ha='center', fontsize=18,
        fontweight='bold', color='#1E293B')
ax.text(9, 23.1, 'End-to-End Donation Lifecycle — Food-Chain Platform',
        ha='center', fontsize=11, color='#64748B')

# ── Lane config ───────────────────────────────────────────────────────────────
LANES = [
    (2.5,  '#EFF6FF', '#3B82F6', 'DONOR'),
    (7.0,  '#F0FDF4', '#16A34A', 'NGO'),
    (11.5, '#FFFBEB', '#D97706', 'BLOCKCHAIN'),
    (16.0, '#FDF2F8', '#9333EA', 'BACKEND / DB'),
]
LANE_W = 4.2
HEADER_H = 22.6

# Draw lane backgrounds
for lx, lbg, lec, lt in LANES:
    r = FancyBboxPatch((lx - LANE_W/2, 0.3), LANE_W, 22.0,
                       boxstyle="square,pad=0",
                       linewidth=1.5, edgecolor='#CBD5E1',
                       facecolor=lbg, alpha=0.35, zorder=0)
    ax.add_patch(r)
    # Header box
    h = FancyBboxPatch((lx - LANE_W/2, HEADER_H - 0.4), LANE_W, 0.8,
                       boxstyle="round,pad=0.0,rounding_size=0.1",
                       linewidth=1.5, edgecolor=lec, facecolor=lbg, zorder=2)
    ax.add_patch(h)
    ax.text(lx, HEADER_H, lt, ha='center', va='center',
            fontsize=11, fontweight='bold', color='#1E293B', zorder=3)

# ── Helpers ───────────────────────────────────────────────────────────────────
def step_box(ax, x, y, text, fc, ec, w=3.8, h=0.75, fs=8.5, zorder=4):
    r = FancyBboxPatch((x - w/2, y - h/2), w, h,
                       boxstyle="round,pad=0.0,rounding_size=0.1",
                       linewidth=1.3, edgecolor=ec, facecolor=fc, zorder=zorder)
    ax.add_patch(r)
    ax.text(x, y, text, ha='center', va='center', fontsize=fs,
            color='#1E293B', multialignment='center', zorder=zorder+1)

def horiz_arrow(ax, x1, y, x2, label='', color='#475569', fs=7.5):
    ax.annotate('', xy=(x2, y), xytext=(x1, y),
                arrowprops=dict(arrowstyle='->', color=color,
                                lw=1.4, mutation_scale=13), zorder=6)
    if label:
        ax.text((x1+x2)/2, y+0.12, label, ha='center', va='bottom',
                fontsize=fs, color='#334155',
                bbox=dict(boxstyle='round,pad=0.15', fc='white',
                          ec='none', alpha=0.9), zorder=7)

def vert_arrow(ax, x, y1, y2, label='', color='#475569', fs=7.5, side='right'):
    ax.annotate('', xy=(x, y2), xytext=(x, y1),
                arrowprops=dict(arrowstyle='->', color=color,
                                lw=1.4, mutation_scale=13), zorder=6)
    if label:
        offset = 0.18 if side == 'right' else -0.18
        ax.text(x + offset, (y1+y2)/2, label, ha='left' if side=='right' else 'right',
                va='center', fontsize=fs, color='#334155',
                bbox=dict(boxstyle='round,pad=0.12', fc='white',
                          ec='none', alpha=0.9), zorder=7)

def step_label(ax, y, num, text):
    ax.text(0.15, y, f'{num}', ha='center', va='center', fontsize=9,
            fontweight='bold', color='white',
            bbox=dict(boxstyle='circle,pad=0.18', fc='#64748B', ec='none'))
    ax.text(0.45, y, text, ha='left', va='center', fontsize=7.5, color='#64748B')

# ════════════════════════════════════════════════════════════════════════════
# STEPS
# ════════════════════════════════════════════════════════════════════════════

# ── Step 1: Register ─────────────────────────────────────────────────────────
y = 21.5
step_label(ax, y, '1', 'Register')
step_box(ax, 2.5, y, 'Register\n(email, password, role)', '#BFDBFE', '#3B82F6')
step_box(ax, 16.0, y, 'Save user to MongoDB\nReturn JWT Token', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 4.4, y, 14.1, 'POST /api/auth/register', color='#3B82F6')
horiz_arrow(ax, 14.1, y-0.18, 4.4, 'JWT Token', color='#9333EA')

# ── Step 2: Connect Wallet ───────────────────────────────────────────────────
y = 19.8
step_label(ax, y, '2', 'Connect Wallet')
step_box(ax, 2.5, y, 'Connect MetaMask\nWallet', '#BFDBFE', '#3B82F6')
step_box(ax, 11.5, y, 'eth_requestAccounts\nReturn wallet address', '#FEF3C7', '#D97706')
step_box(ax, 16.0, y, 'PUT /api/auth/wallet\nSave walletAddress', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 4.4, y, 9.6, 'wallet request', color='#3B82F6')
horiz_arrow(ax, 13.4, y, 14.1, 'address', color='#D97706')

# ── Step 3: Create Food Listing ──────────────────────────────────────────────
y = 18.0
step_label(ax, y, '3', 'Create Listing')
step_box(ax, 2.5, y, 'Fill Add Food Form\n+ Submit', '#BFDBFE', '#3B82F6')
step_box(ax, 11.5, y, 'addFood(name, qty)\ntx.wait() confirmed', '#FEF3C7', '#D97706')
step_box(ax, 16.0, y, 'POST /api/food\nSave listing + onChainId', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 4.4, y, 9.6, 'MetaMask sign', color='#3B82F6')
horiz_arrow(ax, 13.4, y, 14.1, 'tx confirmed', color='#D97706')

# ── Step 4: Browse Marketplace ───────────────────────────────────────────────
y = 16.2
step_label(ax, y, '4', 'Browse Marketplace')
step_box(ax, 7.0, y, 'Browse Marketplace\n(emergency items first)', '#BBF7D0', '#16A34A')
step_box(ax, 16.0, y, 'GET /api/food\nReturn available listings', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 9.0, y, 14.1, 'GET /api/food', color='#16A34A')
horiz_arrow(ax, 14.1, y-0.18, 9.0, 'listings array', color='#9333EA')

# ── Step 5: NGO Claims Food ──────────────────────────────────────────────────
y = 14.4
step_label(ax, y, '5', 'Claim Food')
step_box(ax, 7.0, y, 'Click Request Item', '#BBF7D0', '#16A34A')
step_box(ax, 11.5, y, 'requestFood(id)\ntx.wait() confirmed', '#FEF3C7', '#D97706')
step_box(ax, 16.0, y, 'PUT /api/food/request/:id\nGenerate PIN, status=requested', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 9.0, y, 9.6, 'MetaMask sign', color='#16A34A')
horiz_arrow(ax, 13.4, y, 14.1, 'tx confirmed', color='#D97706')
horiz_arrow(ax, 14.1, y-0.18, 9.0, 'PIN (plaintext)', color='#9333EA')

# ── Step 6: Show PIN ─────────────────────────────────────────────────────────
y = 12.6
step_label(ax, y, '6', 'Show PIN')
step_box(ax, 7.0, y, 'Show PIN Modal\n(6-digit code to Donor)', '#BBF7D0', '#16A34A')
step_box(ax, 2.5, y, 'Donor sees status:\nrequested', '#BFDBFE', '#3B82F6')
horiz_arrow(ax, 5.1, y, 4.4, 'PIN digits', color='#16A34A')

# ── Step 7: Donor Verifies ───────────────────────────────────────────────────
y = 10.8
step_label(ax, y, '7', 'Verify Pickup')
step_box(ax, 2.5, y, 'Enter 6-digit PIN\nin Verify Modal', '#BFDBFE', '#3B82F6')
step_box(ax, 11.5, y, 'confirmPickup(id)\ntx.wait() confirmed', '#FEF3C7', '#D97706')
step_box(ax, 16.0, y, 'PUT /api/food/verify/:id\nVerify PIN hash', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 4.4, y, 9.6, 'MetaMask sign', color='#3B82F6')
horiz_arrow(ax, 13.4, y, 14.1, 'tx confirmed', color='#D97706')

# ── Step 8: Mint Tokens ──────────────────────────────────────────────────────
y = 9.0
step_label(ax, y, '8', 'Mint IMP Tokens')
step_box(ax, 11.5, y, 'mintReward(donor,\n10 x 10^18 IMP)', '#FEF3C7', '#D97706')
step_box(ax, 2.5, y, '+10 IMP in\nMetaMask wallet', '#BFDBFE', '#3B82F6')
vert_arrow(ax, 11.5, 10.42, 9.38, 'triggers', color='#D97706', side='right')
horiz_arrow(ax, 9.6, y, 4.4, '10 IMP tokens minted', color='#D97706')

# ── Step 9: Update Status ────────────────────────────────────────────────────
y = 7.2
step_label(ax, y, '9', 'Update Status')
step_box(ax, 16.0, y, 'status = collected\n+10 impactCredits\nrecalc trustScore', '#E9D5FF', '#9333EA', h=0.9)
step_box(ax, 2.5, y, 'Dashboard updates\ncredits + trust score', '#BFDBFE', '#3B82F6')
vert_arrow(ax, 16.0, 10.42, 7.65, 'update DB', color='#9333EA', side='right')
horiz_arrow(ax, 14.1, y, 4.4, 'updated user object', color='#9333EA')

# ── Step 10: Rate & Certificate ──────────────────────────────────────────────
y = 5.4
step_label(ax, y, '10', 'Rate & Certificate')
step_box(ax, 7.0, y, 'Rate Donation\n(1-5 stars + review)', '#BBF7D0', '#16A34A')
step_box(ax, 16.0, y, 'POST /api/food/review/:id\nSave rating + update trustScore', '#E9D5FF', '#9333EA')
horiz_arrow(ax, 9.0, y, 14.1, 'rating + review', color='#16A34A')

y2 = 3.8
step_box(ax, 7.0, y2, 'Download PDF\nCertificate (jsPDF)', '#BBF7D0', '#16A34A')
step_box(ax, 2.5, y2, 'Certificate saved\nlocally as PDF', '#BFDBFE', '#3B82F6')
ax.text(4.75, y2+0.05, 'Client-side\ngeneration', ha='center', va='center',
        fontsize=7, color='#64748B', style='italic')
horiz_arrow(ax, 5.1, y2, 4.4, '', color='#16A34A')

# ── Legend ────────────────────────────────────────────────────────────────────
legend_items = [
    mpatches.Patch(facecolor='#BFDBFE', edgecolor='#3B82F6', label='Donor Actions'),
    mpatches.Patch(facecolor='#BBF7D0', edgecolor='#16A34A', label='NGO Actions'),
    mpatches.Patch(facecolor='#FEF3C7', edgecolor='#D97706', label='Blockchain Transactions'),
    mpatches.Patch(facecolor='#E9D5FF', edgecolor='#9333EA', label='Backend / Database'),
]
ax.legend(handles=legend_items, loc='lower center', fontsize=9,
          framealpha=0.95, ncol=4, bbox_to_anchor=(0.5, 0.0),
          edgecolor='#CBD5E1')

plt.tight_layout(pad=0.3)
plt.savefig(r'c:\Users\subha\OneDrive\Desktop\BLOCK\diagram2_workflow.png',
            dpi=200, bbox_inches='tight', facecolor='#FAFAFA')
plt.close()
print("DONE: diagram2_workflow.png")
