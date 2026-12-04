import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    failure_drill: {
      executor: 'constant-arrival-rate',
      rate: 55,
      timeUnit: '1s',
      duration: '30m',
      preAllocatedVUs: 20,
      maxVUs: 100,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    dropped_iterations: ['count==0'],
  },
};

export default function () {
  const response = http.get(`${__ENV.BASE_URL}/`);

  check(response, {
    'status is 200': (r) => r.status === 200,
  });
}
