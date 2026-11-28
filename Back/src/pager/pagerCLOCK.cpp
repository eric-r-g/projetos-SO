#include "pager/pagerCLOCK.h"


saida_pag PagerCLOCK::access() {
    std::queue <int> q;
    std::map <int, bool> bit_r;

    for (acc a : accseq) {

	if (!pages.count(a.page_id)) {
        sp.horms.push_back(MISS);
        
	    if (!available) {
            while(bit_r[q.front()]){
                q.push(q.front());
                bit_r[q.front()] = 0;
                q.pop();
            }
            int id_rem = q.front();
            treat_dirty(id_rem);
            pages.erase(id_rem);
            q.pop();
            available++;
	    }

        q.push(a.page_id);
        pages.insert(a.page_id);
        available--;
	} else {
        sp.horms.push_back(HIT);
	}

    bit_r[a.page_id] = 1;
	if (a.at == WRITE) {
	    dirty.insert(a.page_id);
    }
    }

    return sp;
};

