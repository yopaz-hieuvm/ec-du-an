import { computed, defineComponent, h, type PropType, type VNode } from 'vue';

export type IconName =
  | 'grid'
  | 'list'
  | 'shield'
  | 'coupons'
  | 'finance'
  | 'doc'
  | 'folder'
  | 'rows'
  | 'user';

export default defineComponent({
  name: 'NavIcon',
  props: {
    name: {
      type: String as PropType<IconName>,
      required: true,
    },
  },
  setup: (props) => {
    const paths = computed<VNode[]>(() => {
      switch (props.name) {
        case 'grid':
          return [
            h('path', { d: 'M12 3L3 8.5l9 5.5 9-5.5L12 3Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M3 15l9 5 9-5', 'stroke-width': 1.6 }),
            h('path', { d: 'M3 11l9 5 9-5', 'stroke-width': 1.6 }),
          ];
        case 'list':
          return [h('path', { d: 'M4 7h16M4 12h16M4 17h16', 'stroke-width': 1.6, 'stroke-linecap': 'round' })];
        case 'shield':
          return [
            h('path', {
              d: 'M12 21c4.97 0 9-3.582 9-8s-4.03-8-9-8-9 3.582-9 8c0 2.512 1.226 4.77 3.151 6.255L6 19.5l2.148-.951C9.34 18.833 10.647 19 12 19c.7 0 1.383-.072 2.039-.21',
              'stroke-width': 1.6,
              'stroke-linecap': 'round',
            }),
            h('circle', { cx: 12, cy: 13, r: 3, 'stroke-width': 1.6 }),
          ];
        case 'coupons':
          return [
            h('path', { d: 'M5 11V5h6v6H5Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M13 11V9h6v2h-6Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M5 19v-6h6v6H5Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M13 19v-4h6v4h-6Z', 'stroke-width': 1.6 }),
          ];
        case 'finance':
          return [
            h('path', { d: 'M3 10h18M5 14h14', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M12 20c3.866 0 7-3.134 7-7S15.866 6 12 6 5 9.134 5 13s3.134 7 7 7Z', 'stroke-width': 1.6 }),
          ];
        case 'doc':
          return [
            h('path', { d: 'M5 4h14v16H5V4Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M9 9h6', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M9 13h6', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M9 17h6', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
          ];
        case 'folder':
          return [
            h('path', { d: 'M8 4h8l3 4v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8l3-4Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M9 12h6', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M9 16h4', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
          ];
        case 'rows':
          return [
            h('path', { d: 'M5 6h14', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M5 10h14', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M5 14h14', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
            h('path', { d: 'M5 18h14', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
          ];
        case 'user':
          return [
            h('path', { d: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'stroke-width': 1.6 }),
            h('path', { d: 'M4 22a8 8 0 0 1 16 0', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
          ];
        default:
          return [];
      }
    });

    return () =>
      h(
        'svg',
        { xmlns: 'http://www.w3.org/2000/svg', class: 'h-4 w-4', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor' },
        paths.value,
      );
  },
});
