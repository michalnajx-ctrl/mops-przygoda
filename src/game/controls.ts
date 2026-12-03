// Wspólny stan sterowania: dotyk (HUD) + klawiatura (GameScene).
export const Touch = {
  joyX: 0,
  joyY: 0,
  jumpHeld: false,
  jumpPressed: false,
  actionPressed: false,
  reset() {
    this.joyX = 0;
    this.joyY = 0;
    this.jumpHeld = false;
    this.jumpPressed = false;
    this.actionPressed = false;
  },
};
