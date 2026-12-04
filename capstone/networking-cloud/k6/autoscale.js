import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    autoscale: {
      executor: 'ramping-arrival-rate',
      startRate: 18,
      timeUnit: '1s',
      preAllocatedVUs: 20,
      maxVUs: 100,
      stages: [
        { target: 18, duration: '1m' },
        { target: 36, duration: '1m' },
        { target: 36, duration: '1m' },
        { target: 55, duration: '1m' },
        { target: 55, duration: '4m' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const response = http.get(`${__ENV.BASE_URL}/`);

  check(response, {
    'status is 200': (r) => r.status === 200,
  });
}
