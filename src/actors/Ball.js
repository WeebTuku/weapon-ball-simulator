class Ball {
    /**
     * @param {number} x - Starting horizontal position
     * @param {number} y - Starting vertical position
     * @param {number} radius - Size of the ball
     * @param {string} color - Fallback color if no image is loaded
     * @param {string|null} imageSrc - Optional URL/Path to an image texture
     */
    constructor(x, y, radius, color = '#ff4757', imageSrc = null) {
        this.radius = radius;
        
        // Define the physics options for Matter.js
        const options = {
            restitution: 1, // perfectly elastic collisions (no energy lost)
            friction: 0,    // no surface friction
            frictionAir: 0, // no air damping
            frictionStatic: 0,
            // Prevent the ball from rotating so the image stays upright
            inertia: Infinity,
            inverseInertia: 0,
            render: {}
        };

        // If the user provided an image path, use it as a texture!
        if (imageSrc) {
            options.render.sprite = {
                texture: imageSrc,
                // Scales the image to match the actual physics circle radius
                xScale: (radius * 2) / 100, // Assumes a base 100x100px image
                yScale: (radius * 2) / 100
            };
        } else {
            // Fallback to solid color if no image is provided
            options.render.fillStyle = color;
        }

        // Create the actual Matter.js rigid body
        this.body = Matter.Bodies.circle(x, y, radius, options);
    }

    /**
     * Helper method to easily add this ball to the simulator world
     */
    addToWorld(world) {
        Matter.Composite.add(world, this.body);
    }
}