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

        // Position the sword so its center is offset from the ball's center
        const swordX = this.body.position.x + radius + swordLength / 2;
        const swordY = this.body.position.y;

        this.sword = Matter.Bodies.rectangle(swordX, swordY, swordLength, swordWidth, swordOptions);

        // Constraint to keep the sword at a fixed distance from the ball center
        this.constraint = Matter.Constraint.create({
            bodyA: this.body,
            pointA: { x: 0, y: 0 },
            bodyB: this.sword,
            pointB: { x: 0, y: 0 },
            length: radius + swordLength / 2,
            stiffness: 1,
            render: { visible: false }
        });

        this._engine = null;
        this._boundBeforeUpdate = null;
    }

    /**
     * Add swordball to world and, optionally, the engine to maintain constant sword spin.
     * @param {Composite} world
     * @param {Engine} engine (optional)
     */
    addToWorld(world, engine) {
        Matter.Composite.add(world, [this.body, this.sword, this.constraint]);

        if (engine && !this._boundBeforeUpdate) {
            this._engine = engine;
            this._boundBeforeUpdate = () => {
                // Force a consistent angular velocity on the sword each tick
                Matter.Body.setAngularVelocity(this.sword, this.rotationSpeed);
            };
            Matter.Events.on(engine, 'beforeUpdate', this._boundBeforeUpdate);
        }
    }
}
