import matplotlib.pyplot as plt
import io
import base64
from typing import Dict

def generate_resource_chart(allocation: Dict[str, int], shortfall: Dict[str, int]) -> str:
    """
    Generates a stacked bar chart for resources.
    Returns a base64 encoded string of the image.
    """
    labels = ['Shelters', 'Boats']
    allocated_vals = [allocation.get('shelters', 0), allocation.get('boats', 0)]
    shortfall_vals = [shortfall.get('shelters', 0), shortfall.get('boats', 0)]

    fig, ax = plt.subplots(figsize=(6, 4))
    
   
    color_allocated = '#2ca02c' 
    color_shortfall = '#98df8a' 
    
    ax.bar(labels, allocated_vals, label='Allocated', color=color_allocated)
    ax.bar(labels, shortfall_vals, bottom=allocated_vals, label='Shortfall', color=color_shortfall)
    
    ax.set_ylabel('Quantity Required')
    ax.set_title('Logistics: Deployment vs Critical Shortfall')
    ax.legend()
    
   
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    
   
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    
    
    return base64.b64encode(buf.getvalue()).decode('utf-8')

def generate_environmental_metrics_chart(metrics: Dict[str, float]) -> str:
    """
    Generates a bar chart for environmental data (e.g., TDS, Conductivity).
    """
    labels = list(metrics.keys())
    values = list(metrics.values())
    
    fig, ax = plt.subplots(figsize=(6, 4))
    
    
    colors = ['#1b5e20', '#4caf50', '#81c784']
    
    ax.bar(labels, values, color=colors[:len(labels)])
    
    ax.set_ylabel('Measurement Levels')
    ax.set_title('Environmental Context Metrics')
    
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    
    return base64.b64encode(buf.getvalue()).decode('utf-8')