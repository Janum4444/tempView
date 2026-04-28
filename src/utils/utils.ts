import { createAnimation } from '@ionic/vue';

const formatDate = (dateString?: string): string => {
  let date: Date;

  if (dateString) {
    date = new Date(dateString);
  } else {
    date = new Date(); // Today's date if no dateString is provided
  }

  const month = ('0' + (date.getUTCMonth() + 1)).slice(-2);
  const day = ('0' + date.getUTCDate()).slice(-2);
  const year = date.getUTCFullYear();

  return `${month}/${day}/${year}`;
};

const enterAnimation = (baseEl: HTMLElement) => {
  const root = baseEl.shadowRoot;

  const backdropAnimation = createAnimation()
    .addElement(root!.querySelector('ion-backdrop')!)
    .fromTo('opacity', '0.01', 'var(--backdrop-opacity)');

  const wrapperAnimation = createAnimation()
    .addElement(root!.querySelector('.modal-wrapper')!)
    .keyframes([
      { offset: 0, opacity: '1', transform: 'translateX(-100%)' },
      { offset: 1, opacity: '1', transform: 'translateX(0%)' },
    ]);

  return createAnimation()
    .addElement(baseEl)
    .easing('ease-out')
    .duration(500)
    .addAnimation([backdropAnimation, wrapperAnimation]);
};

const leaveAnimation = (baseEl: HTMLElement) => {
  return enterAnimation(baseEl).direction('reverse');
};


export { formatDate, enterAnimation, leaveAnimation };
