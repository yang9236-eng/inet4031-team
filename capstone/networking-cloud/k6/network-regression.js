import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    regression: {
      executor: 'constant-arrival-rate',
      rate: 55,
      timeUnit: '1s',
      duration: '60s',
      preAllocatedVUs: 20,
      maxVUs: 100,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    checks: ['rate>0.99'],
    dropped_iterations: ['count==0'],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/health`);
  check(res, {
    'HTTP status is 200': (r) => r.status === 200,
  });
}
