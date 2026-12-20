import { memo } from 'react';
import {
  BaseEdge,
  EdgeText,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';

export const Connector = memo(function Connector(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, style, markerEnd, markerStart, label, data } = props;
  // Handle hit areas extend six pixels beyond the visible node.
  const endpoints = {
    sourceX:
      sourceX + (props.sourcePosition === 'left' ? 6 : props.sourcePosition === 'right' ? -6 : 0),
    sourceY:
      sourceY + (props.sourcePosition === 'top' ? 6 : props.sourcePosition === 'bottom' ? -6 : 0),
    targetX:
      targetX + (props.targetPosition === 'left' ? 4 : props.targetPosition === 'right' ? -4 : 0),
    targetY:
      targetY + (props.targetPosition === 'top' ? 4 : props.targetPosition === 'bottom' ? -4 : 0),
  };
  const routing = data?.routing;
  const sequenceY = Number(data?.sequenceY);
  const pathFn =
    routing === 'straight'
      ? getStraightPath
      : routing === 'curve'
        ? getBezierPath
        : getSmoothStepPath;
  const [path, x, y] = sequenceY
    ? ['M ' + sourceX + ' ' + sequenceY + ' H ' + targetX, (sourceX + targetX) / 2, sequenceY - 14]
    : pathFn({
        ...props,
        ...endpoints,
        borderRadius: 12,
        offset: 15,
        centerY:
          data?.entering && targetY > sourceY ? sourceY + (targetY - sourceY) * 0.33 : undefined,
      });
  const vertical = Math.abs(sourceX - targetX) < 4 && Math.abs(sourceY - targetY) > 50;
  return (
    <>
      <BaseEdge
        path={path}
        style={style}
        markerEnd={markerEnd}
        markerStart={markerStart}
        interactionWidth={18}
      />
      {label && (
        <EdgeText
          x={x + (vertical ? 12 + String(label).length * 3.1 : 0)}
          y={y}
          label={label}
          labelStyle={{ fontSize: 13, fontWeight: 500, fill: 'var(--muted)' }}
          labelBgStyle={{ fill: 'var(--board)' }}
          labelBgPadding={[6, 4]}
          labelBgBorderRadius={5}
        />
      )}
    </>
  );
});
