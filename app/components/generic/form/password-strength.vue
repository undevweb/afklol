<template>
  <div>
    <q-linear-progress
        :value="progress[valueProgress].percent"
        :color="progress[valueProgress].color"
        class="q-mt-sm"
    />
    <!--    <div-->
    <!--      :style="{-->
    <!--        display:'block',-->
    <!--        height:'137px',-->
    <!--        'margin': 'auto',-->
    <!--        ...progress[valueProgress].image-->
    <!--      }"-->
    <!--    />-->
  </div>
</template>
<script setup lang="ts">

const props = defineProps({
  password: {
    type: String,
    default: null
  }
});

const progress = {
  VERY_WEAK: {
    percent: 0.01,
    color: 'green',
    image: {
      width: '70px',
      background: 'url("/strength.png") 0 0 no-repeat'
    }
  },
  WEAK: {
    percent: 0.25,
    color: 'green',
    image: {
      width: '65px',
      background: 'url("/strength.png") -70px 0 no-repeat'
    }
  },
  MEDIUM: {
    percent: 0.50,
    color: 'orange',
    image: {
      width: '50px',
      background: 'url("/strength.png") -135px 0 no-repeat'
    }
  },
  STRONG: {
    percent: 0.75,
    color: 'red',
    image: {
      width: '85px',
      background: 'url("/strength.png") -185px 0 no-repeat'
    }
  },
  VERY_STRONG: {
    percent: 1,
    color: 'purple',
    image: {
      width: '85px',
      background: 'url("/strength.png") -270px 0 no-repeat'
    }
  }
};

const valueProgress = computed(() => {
  if (props.password.length < 3) {
    return 'WEAK';
  }
  if (props.password.length < 4) {
    return 'MEDIUM';
  }
  if (props.password.length < 5) {
    return 'STRONG';
  }
  if (props.password.length >= 5) {
    return 'VERY_STRONG';
  }

  return 'VERY_WEAK';
});

const currentStrength = computed(() => ({
  display: 'block',
  height: '137px',
  ...progress[valueProgress()].image
}));

// function calcStrength(password : string){

// const length = password.length;
// if (!password || !password.length) {
//   return 'VERY_WEAK';
// }
// const passwordChars = count_chars(password, 1);
// $chars = \count($password);

// $control = $digit = $upper = $lower = $symbol = $other = 0;
// passwordChars.forEach( chr => count) {
//   match (true) {
//     $chr < 32 || 127 === $chr => $control = 33,
//     48 <= $chr && $chr <= 57 => $digit = 10,
//     65 <= $chr && $chr <= 90 => $upper = 26,
//     97 <= $chr && $chr <= 122 => $lower = 26,
//     128 <= $chr => $other = 128,
//   default => $symbol = 33,
//   };
// }
//
// $pool = $lower + $upper + $digit + $symbol + $control + $other;
// $entropy = $chars * log($pool, 2) + ($length - $chars) * log($chars, 2);
// }

</script>
