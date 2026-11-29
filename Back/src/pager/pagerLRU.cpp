#include "pager/pagerLRU.h"

saida_pag PagerLRU::access() {
    saida_pag sp;
    for (acc a : accseq) {
	if (!pages.count(a.page_id)) {
	    sp.horms.push_back(MISS);
	    if (!available) {
		sp.evictions++;
		int t, page_id;
		do {
		    t = next_subs.top().first;
		    page_id = next_subs.top().second;
		    next_subs.pop();
		} while (!pages.count(page_id) || last_use[page_id] != t);
		pages.erase(page_id);
		treat_dirty(page_id);
		available++;
	    }
	    pages.insert(a.page_id);
	    available--;
	} else {
	    sp.horms.push_back(HIT);
	}
	if (a.at == WRITE) {
	    dirty.insert(a.page_id);
	}

	last_use[a.page_id] = curr_time;
	next_subs.push(std::make_pair(curr_time, a.page_id));
	curr_time++;
    }

    return sp;
};
