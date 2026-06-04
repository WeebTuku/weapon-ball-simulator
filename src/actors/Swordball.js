class Swordball extends Ball {
    /**
     * @param {number} x
     * @param {number} y
     * @param {number} radius
     * @param {string} color
     * @param {string|null} imageSrc
     * @param {object} opts - additional options: swordLength, swordWidth, rotationSpeed
     */
    constructor(x, y, radius, color = '#ff4757', imageSrc = null, opts = {}) {
        super(x, y, radius, color, imageSrc);

        const swordLength = opts.swordLength || radius * 2;
        const swordWidth = opts.swordWidth || Math.max(6, Math.floor(radius / 2));
        // angular velocity in radians per tick; use a small value
        this.rotationSpeed = (opts.rotationSpeed != null) ? opts.rotationSpeed : 0.2;

        const swordOptions = {
            restitution: 1,
            friction: 0,
            frictionAir: 0,
            render: { fillStyle: opts.swordColor || '#cccccc' }
        };

        // We'll control the sword position/angle manually each tick so it behaves like
        // it's rigidly attached to the ball. Create the sword body and lock its rotation.
        const swordX = this.body.position.x + radius + swordLength / 2;
        const swordY = this.body.position.y;
        this.sword = Matter.Bodies.rectangle(swordX, swordY, swordLength, swordWidth, swordOptions);
        // Lock sword rotation so we can control it directly
        if (Matter.Body && typeof Matter.Body.setInertia === 'function') {
            Matter.Body.setInertia(this.sword, Infinity);
        } else {
            this.sword.inertia = Infinity;
            this.sword.inverseInertia = 0;
        }

        // Track the sword angle relative to world; we'll increment this each tick
        this.swordAngle = 0;
        this._engine = null;
        this._boundBeforeUpdate = null;
    }

    /**
     * Add swordball to world and, optionally, the engine to maintain constant sword spin.
     * @param {Composite} world
     * @param {Engine} engine (optional)
     */
    addToWorld(world, engine) {
        // add bodies to world
        Matter.Composite.add(world, [this.body, this.sword]);

        if (engine && !this._boundBeforeUpdate) {
            this._engine = engine;
            // Each tick, compute the sword's proper position relative to the ball center
            this._boundBeforeUpdate = () => {
                // advance sword angle
                this.swordAngle += this.rotationSpeed;
                const bx = this.body.position.x;
                const by = this.body.position.y;
                const distance = this.radius + (swordLength / 2);
                const sx = bx + Math.cos(this.swordAngle) * distance;
                const sy = by + Math.sin(this.swordAngle) * distance;

                // Set sword position and angle directly so it stays glued to the ball
                Matter.Body.setPosition(this.sword, { x: sx, y: sy });
                Matter.Body.setAngle(this.sword, this.swordAngle);
            };
            Matter.Events.on(engine, 'beforeUpdate', this._boundBeforeUpdate);
        }
    }
}
