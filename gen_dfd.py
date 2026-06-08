"""
Data Flow Diagram - Food-Chain
Standard DFD notation: External Entities, Processes, Data Stores
"""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch

fig, ax = plt.subplots(figsize=(18, 22))
ax.set_xlim(0, 18)
ax.set_ylim(0, 22)
ax.axis('off')
fig.patch.set_facecolor('#FAFAFA')

# ── Title ────────────────────────────────────────────────────────────────────
ax.text(9, 21.55, 'Data Flow Diagram (DFD)', ha='center', fontsize=18,
        fontweight='bold', color='#1E293B')
ax.text(9, 21.1, 'Food-Chain: Blockchain-Based Food Donation Platform',
        ha='center', fontsize=11, color='#64748B')

# ── Helpers ───────────────────────────────────────────────────────────────────
def entity(ax, x, y, w, h, text, fs=10, zorder=4):
    """External entity: double-bordered rectangle."""
    # Outer border
    r1 = FancyBboxPatch((x-w/2-0.1, y-h/2-0.1), w+0.2, h+0.2,
                        boxstyle="square,pad=0", linewidth=2.0,
                        edgecolor='#1E293B', facecolor='#F1F5F9', zorder=zorder)
    # Inner border
    r2 = FancyBboxPatch((x-w/2, y-h/2), w, h,
                        boxstyle="square,pad=0", linewidth=2.0,
                        edgecolor='#1E293B', facecolor='#F1F5F9', zorder=zorder+1)
    ax.add_patch(r1); ax.add_patch(r2)
    ax.text(x, y, text, ha='center', va='center', fontsize=fs,
            fontweight='bold', color='#1E293B', zorder=zorder+2)

def process(ax, x, y, w, h, pid, text, fs=9, zorder=4):
    """Process: circle or rounded rectangle with process number."""
    r = FancyBboxPatch((x-w/2, y-h/2), w, h,
                       boxstyle="round,pad=0.0,rounding_size=0.15",
                       linewidth=2.0, edgecolor='#1D4ED8',
                       facecolor='#DBEAFE', zorder=zorder)
    ax.add_patch(r)
    # Divider line for process number
    ax.plot([x-w/2, x-w/2+0.7], [y+h/2, y+h/2], color='#1D4ED8', lw=0, zorder=zorder+1)
    # Process number badge
    badge = FancyBboxPatch((x-w/2, y-h/2), 0.65, h,
                           boxstyle="round,pad=0.0,rounding_size=0.1",
                           linewidth=0, edgecolor='none',
                           facecolor='#1D4ED8', zorder=zorder+1)
    ax.add_patch(badge)
    ax.text(x-w/2+0.32, y, pid, ha='center', va='center', fontsize=9,
            fontweight='bold', color='white', zorder=zorder+2)
    ax.text(x+0.1, y, text, ha='center', va='center', fontsize=fs,
            color='#1E293B', multialignment='center', zorder=zorder+2)

def datastore(ax, x, y, w, h, did, text, fs=9, zorder=4):
    """Data store: open-ended rectangle with store ID."""
    # Fill
    r = FancyBboxPatch((x-w/2, y-h/2), w, h,
                       boxstyle="square,pad=0", linewidth=0,
                       edgecolor='none', facecolor='#FEF9C3', zorder=zorder)
    ax.add_patch(r)
    # Top and bottom lines only
    ax.plot([x-w/2, x+w/2], [y+h/2, y+h/2], color='#92400E', lw=2.0, zorder=zorder+1)
    ax.plot([x-w/2, x+w/2], [y-h/2, y-h/2], color='#92400E', lw=2.0, zorder=zorder+1)
    # ID section divider
    ax.plot([x-w/2+0.7, x-w/2+0.7], [y-h/2, y+h/2], color='#92400E', lw=1.5, zorder=zorder+1)
    ax.text(x-w/2+0.35, y, did, ha='center', va='center', fontsize=9,
            fontweight='bold', color='#92400E', zorder=zorder+2)
    ax.text(x+0.1, y, text, ha='center', va='center', fontsize=fs,
            color='#1E293B', multialignment='center', zorder=zorder+2)

def flow(ax, x1, y1, x2, y2, label='', color='#334155', fs=8, lw=1.5,
         label_offset=(0, 0.12)):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=color,
                                lw=lw, mutation_scale=14), zorder=6)
    if label:
        mx = (x1+x2)/2 + label_offset[0]
        my = (y1+y2)/2 + label_offset[1]
        ax.text(mx, my, label, ha='center', va='center', fontsize=fs,
                color='#1E293B',
                bbox=dict(boxstyle='round,pad=0.2', fc='white',
                          ec='#CBD5E1', lw=0.8, alpha=0.95), zorder=7)

# ════════════════════════════════════════════════════════════════════════════
# COLUMN HEADERS
# ════════════════════════════════════════════════════════════════════════════
for cx, ct, cc in [(2.5,'External Entities','#64748B'),
                   (8.5,'Processes','#1D4ED8'),
                   (14.5,'Data Stores','#92400E')]:
    ax.text(cx, 20.5, ct, ha='center', va='center', fontsize=10,
            fontweight='bold', color=cc,
            bbox=dict(boxstyle='round,pad=0.3', fc='white',
                      ec='#CBD5E1', lw=1.2))

# Column dividers
ax.axvline(x=5.0,  ymin=0.02, ymax=0.94, color='#E2E8F0', lw=1.5, ls='--')
ax.axvline(x=11.5, ymin=0.02, ymax=0.94, color='#E2E8F0', lw=1.5, ls='--')

# ════════════════════════════════════════════════════════════════════════════
# EXTERNAL ENTITIES
# ════════════════════════════════════════════════════════════════════════════
entity(ax, 2.5, 18.0, 3.0, 1.0, 'Donor')
entity(ax, 2.5, 12.0, 3.0, 1.0, 'NGO')
entity(ax, 2.5,  5.5, 3.0, 1.0, 'Admin')

# ════════════════════════════════════════════════════════════════════════════
# PROCESSES
# ════════════════════════════════════════════════════════════════════════════
process(ax, 8.5, 19.0, 4.5, 1.0, 'P1', 'Register / Login')
process(ax, 8.5, 16.5, 4.5, 1.0, 'P2', 'Create Food Listing')
process(ax, 8.5, 13.5, 4.5, 1.0, 'P3', 'Claim Food (NGO)')
process(ax, 8.5, 10.0, 4.5, 1.2, 'P4', 'Verify Pickup\n(PIN + On-chain)')
process(ax, 8.5,  5.5, 4.5, 1.0, 'P5', 'Admin Management')

# ════════════════════════════════════════════════════════════════════════════
# DATA STORES
# ════════════════════════════════════════════════════════════════════════════
datastore(ax, 14.5, 19.0, 5.5, 0.9, 'D1', 'Users (MongoDB)')
datastore(ax, 14.5, 16.5, 5.5, 0.9, 'D2', 'Foods (MongoDB)')
datastore(ax, 14.5, 13.5, 5.5, 0.9, 'D3', 'Blockchain\n(FoodDonation Contract)')
datastore(ax, 14.5, 10.5, 5.5, 0.9, 'D4', 'ImpactToken\n(ERC-20 Contract)')
datastore(ax, 14.5,  7.5, 5.5, 0.9, 'D5', 'Notifications (MongoDB)')

# ════════════════════════════════════════════════════════════════════════════
# DATA FLOWS
# ════════════════════════════════════════════════════════════════════════════

# ── P1 Register/Login ────────────────────────────────────────────────────────
flow(ax, 2.5+1.5, 18.0, 6.25, 19.0, 'email, password, role', color='#3B82F6')
flow(ax, 10.75, 19.0, 11.75, 19.0, 'store user record', color='#16A34A')
flow(ax, 11.75, 18.8, 10.75, 18.8, 'JWT token', color='#9333EA')
flow(ax, 8.5, 18.5, 8.5, 17.0, 'JWT token', color='#9333EA', label_offset=(0.5, 0))

# ── P2 Create Food Listing ───────────────────────────────────────────────────
flow(ax, 2.5+1.5, 17.7, 6.25, 16.5, 'food details + image', color='#3B82F6')
flow(ax, 10.75, 16.5, 11.75, 16.5, 'save listing + onChainId', color='#16A34A')
flow(ax, 10.75, 16.3, 11.75, 13.7, 'addFood() on-chain', color='#D97706')

# ── P3 Claim Food ────────────────────────────────────────────────────────────
flow(ax, 2.5+1.5, 12.0, 6.25, 13.5, 'claim request', color='#16A34A')
flow(ax, 11.75, 13.7, 10.75, 13.7, 'available listings', color='#9333EA')
flow(ax, 10.75, 13.5, 11.75, 13.5, 'requestFood() on-chain', color='#D97706')
flow(ax, 10.75, 13.3, 11.75, 16.7, 'update status + PIN hash', color='#16A34A',
     label_offset=(1.2, 0))
flow(ax, 8.5, 13.0, 8.5, 10.6, 'PIN (plaintext)', color='#9333EA',
     label_offset=(0.8, 0))
flow(ax, 10.75, 13.1, 11.75, 7.7, 'notification', color='#64748B',
     label_offset=(1.5, 0))

# ── P4 Verify Pickup ─────────────────────────────────────────────────────────
flow(ax, 2.5+1.5, 17.5, 6.25, 10.0, 'PIN entry', color='#3B82F6',
     label_offset=(-0.8, 0))
flow(ax, 10.75, 10.0, 11.75, 13.5, 'confirmPickup() on-chain', color='#D97706',
     label_offset=(1.5, 0))
flow(ax, 14.5, 13.05, 14.5, 10.95, 'mint 10 IMP tokens', color='#DC2626')
flow(ax, 11.75, 10.5, 4.0, 10.5, '10 IMP to wallet', color='#DC2626')
flow(ax, 10.75, 9.8, 11.75, 16.3, 'status=collected\n+impactCredits', color='#16A34A',
     label_offset=(-1.5, 0))

# ── P5 Admin Management ──────────────────────────────────────────────────────
flow(ax, 2.5+1.5, 5.5, 6.25, 5.5, 'verify NGO request', color='#64748B')
flow(ax, 10.75, 5.5, 11.75, 18.55, 'isVerified = true', color='#16A34A',
     label_offset=(1.8, 0))
flow(ax, 11.75, 16.05, 10.75, 5.7, 'stats query', color='#9333EA',
     label_offset=(-1.8, 0))

# ════════════════════════════════════════════════════════════════════════════
# LEGEND
# ════════════════════════════════════════════════════════════════════════════
legend_items = [
    mpatches.Patch(facecolor='#F1F5F9', edgecolor='#1E293B', label='External Entity'),
    mpatches.Patch(facecolor='#DBEAFE', edgecolor='#1D4ED8', label='Process'),
    mpatches.Patch(facecolor='#FEF9C3', edgecolor='#92400E', label='Data Store'),
]
ax.legend(handles=legend_items, loc='lower center', fontsize=9.5,
          framealpha=0.95, ncol=3, bbox_to_anchor=(0.5, 0.0),
          edgecolor='#CBD5E1')

# ── Notation note ─────────────────────────────────────────────────────────────
ax.text(9, 1.0,
        'DFD Notation:  Rectangle = External Entity  |  Rounded Rectangle = Process  |  Open Rectangle = Data Store',
        ha='center', va='center', fontsize=8, color='#94A3B8', style='italic')

plt.tight_layout(pad=0.3)
plt.savefig(r'c:\Users\subha\OneDrive\Desktop\BLOCK\diagram3_dfd.png',
            dpi=200, bbox_inches='tight', facecolor='#FAFAFA')
plt.close()
print("DONE: diagram3_dfd.png")
