import { Box } from '@chakra-ui/react';

/** 難易度（3 段階）の星 */
export function Stars({ n }: { n: 1 | 2 | 3 }) {
  return (
    <Box
      as='span'
      role='img'
      aria-label={`難易度 ${n} / 3`}
      color='var(--accent)'
      fontSize='14px'
      letterSpacing='1px'
    >
      {'★'.repeat(n)}
      <Box as='span' color='var(--border)'>
        {'★'.repeat(3 - n)}
      </Box>
    </Box>
  );
}
