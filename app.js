// Simple Digital Painting App JavaScript

class SimplePaintingApp {
    constructor() {
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.currentTool = 'paint';
        this.brushSize = 10;
        this.currentColor = '#000000';
        
        // Colors from provided data
        this.colors = ["#000000", "#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#FFA500", "#FFFFFF"];
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupColorPalette();
        this.setupEventListeners();
        this.updateBrushSizeDisplay();
    }

    setupCanvas() {
        // Set up canvas context for smooth drawing
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.globalAlpha = 1.0;
    }

    setupColorPalette() {
        const colorPalette = document.getElementById('colorPalette');
        
        this.colors.forEach((color, index) => {
            const colorBtn = document.createElement('button');
            colorBtn.className = 'color-btn';
            colorBtn.style.backgroundColor = color;
            colorBtn.setAttribute('data-color', color);
            colorBtn.title = `Color: ${color}`;
            
            // Set first color as active
            if (index === 0) {
                colorBtn.classList.add('active');
            }
            
            colorBtn.addEventListener('click', () => this.selectColor(color, colorBtn));
            colorPalette.appendChild(colorBtn);
        });
    }

    setupEventListeners() {
        // Canvas drawing events
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', this.handleTouch.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouch.bind(this));
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));

        // Tool buttons
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectTool(e.target.getAttribute('data-tool'), e.target);
            });
        });

        // Brush size slider
        const brushSizeSlider = document.getElementById('brushSizeSlider');
        brushSizeSlider.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            this.updateBrushSizeDisplay();
        });

        // Clear button
        document.getElementById('clearBtn').addEventListener('click', this.clearCanvas.bind(this));

        // Prevent context menu on canvas
        this.canvas.addEventListener('contextmenu', e => e.preventDefault());
    }

    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    startDrawing(e) {
        this.isDrawing = true;
        const coords = this.getCanvasCoordinates(e);
        this.lastX = coords.x;
        this.lastY = coords.y;
        
        // Set drawing properties immediately
        this.updateDrawingProperties();
        
        // Start the path and draw initial dot
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(this.lastX, this.lastY);
        this.ctx.stroke();
    }

    draw(e) {
        if (!this.isDrawing) return;
        
        const coords = this.getCanvasCoordinates(e);
        
        // Update drawing properties for each draw call
        this.updateDrawingProperties();
        
        // Draw line from last position to current position
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(coords.x, coords.y);
        this.ctx.stroke();
        
        // Update last position
        this.lastX = coords.x;
        this.lastY = coords.y;
    }

    updateDrawingProperties() {
        // Set line width
        this.ctx.lineWidth = this.brushSize;
        
        // Set composite operation based on tool
        if (this.currentTool === 'paint') {
            this.ctx.globalCompositeOperation = 'source-over';
            this.ctx.strokeStyle = this.currentColor;
            this.ctx.fillStyle = this.currentColor;
        } else if (this.currentTool === 'erase') {
            this.ctx.globalCompositeOperation = 'destination-out';
            this.ctx.strokeStyle = 'rgba(0,0,0,1)'; // Color doesn't matter for erasing
        }
    }

    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.ctx.beginPath(); // Reset path
        }
    }

    handleTouch(e) {
        e.preventDefault();
        const touch = e.touches[0] || e.changedTouches[0];
        
        // Create a mouse event from touch event
        const mouseEvent = new MouseEvent(
            e.type === 'touchstart' ? 'mousedown' : 
            e.type === 'touchmove' ? 'mousemove' : 'mouseup',
            {
                clientX: touch.clientX,
                clientY: touch.clientY,
                button: 0
            }
        );
        
        // Handle the converted mouse event
        if (e.type === 'touchstart') {
            this.startDrawing(mouseEvent);
        } else if (e.type === 'touchmove') {
            this.draw(mouseEvent);
        } else if (e.type === 'touchend') {
            this.stopDrawing();
        }
    }

    selectTool(tool, buttonElement) {
        this.currentTool = tool;
        
        // Update button states
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        buttonElement.classList.add('active');
        
        // Update cursor
        this.canvas.style.cursor = 'crosshair';
    }

    selectColor(color, buttonElement) {
        this.currentColor = color;
        
        // Update button states
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        buttonElement.classList.add('active');
        
        console.log('Color selected:', color); // Debug log
    }

    updateBrushSizeDisplay() {
        document.getElementById('brushSizeDisplay').textContent = this.brushSize;
    }

    clearCanvas() {
        if (confirm('Are you sure you want to clear the canvas? This cannot be undone.')) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SimplePaintingApp();
});

// Prevent default drag behavior
document.addEventListener('dragstart', e => e.preventDefault());