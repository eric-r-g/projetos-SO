#ifndef PAGER_CLOCK_H
#define PAGER_CLOCK_H

#include "pager/pager.h"
#include <map>
#include <queue>

class PagerCLOCK : Pager {

    public:
    using Pager::Pager;
    saida_pag access() override;
};

#endif


