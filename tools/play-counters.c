#include <inttypes.h>
#include <libproc.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/resource.h>

// One snapshot of Chrome's processes, in the order reported by Chrome.
int main(int argc, char **argv) {
  for (int i = 1; i < argc; ++i) {
    char *end;
    long pid = strtol(argv[i], &end, 10);
    if (*end || pid <= 0 || pid > INT_MAX) return 2;
    struct rusage_info_v6 r = {0};
    if (proc_pid_rusage((int)pid, RUSAGE_INFO_V6, (rusage_info_t *)&r)) {
      perror("proc_pid_rusage");
      return 1;
    }
    printf("%ld %" PRIu64 " %" PRIu64 " %" PRIu64 " %" PRIu64 "\n",
           pid, r.ri_proc_start_abstime, r.ri_instructions, r.ri_cycles, r.ri_phys_footprint);
  }
  return argc > 1 ? 0 : 2;
}
