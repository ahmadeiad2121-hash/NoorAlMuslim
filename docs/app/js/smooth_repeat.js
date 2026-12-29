(function(){
  const origSeek = Audio.prototype.__lookupSetter__("currentTime");
  if (origSeek) {
    Object.defineProperty(HTMLMediaElement.prototype, "currentTime", {
      set: function(val) {
        if (this.id !== "adhan-player" && !this.paused && Math.abs(this.currentTime - val) > 0.5) {
          const targetVol = this.volume || 1;
          this.volume = 0.05;
          origSeek.call(this, val);
          let v = 0.05;
          const up = setInterval(() => {
            v += 0.12;
            if (v >= targetVol) { this.volume = targetVol; clearInterval(up); }
            else this.volume = v;
          }, 35);
        } else { origSeek.call(this, val); }
      },
      get: Audio.prototype.__lookupGetter__("currentTime")
    });
  }
})();
