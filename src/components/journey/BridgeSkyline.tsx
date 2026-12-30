import React from 'react';

// Keep the mascot and the landscape separate so the bridge stays visible on narrow screens.
export function BridgeSkyline() {
  return (
    <div className="jy-landscape" aria-hidden="true">
      <img className="jy-skyline" src="/images/journey-bridge.webp" width="1080" height="720"
        fetchPriority="high" alt="" />
      <img className="jy-greeter" src="/images/omran-c/hero.webp" width="486" height="648" alt="" />
    </div>
  );
}
