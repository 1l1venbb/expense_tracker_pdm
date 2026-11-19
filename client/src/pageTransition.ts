import { createAnimation, type AnimationBuilder } from '@ionic/react';

// Replaces Ionic's default iOS/MD page-transition animation (slide + shadow)
// with a plain fade+scale, applied to every page navigation in the app.
const pageTransition: AnimationBuilder = (_baseEl, opts) => {
    const root = createAnimation().duration(200).easing('ease-in-out');

    if (opts?.enteringEl) {
        root.addAnimation(
            createAnimation()
                .addElement(opts.enteringEl)
                .fromTo('opacity', '0', '1')
                .fromTo('transform', 'scale(0.98)', 'scale(1)')
        );
    }

    if (opts?.leavingEl) {
        root.addAnimation(
            createAnimation()
                .addElement(opts.leavingEl)
                .fromTo('opacity', '1', '0')
        );
    }

    return root;
};

export default pageTransition;
