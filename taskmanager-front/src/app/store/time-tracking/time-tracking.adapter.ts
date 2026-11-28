import { createEntityAdapter } from '@ngrx/entity';
import {TimeTracking} from '../../types/time-tracking.type';

export const timeTrackingAdapter = createEntityAdapter<TimeTracking>({
  selectId: (item) => item.id,
});
